"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Lock, RotateCcw, TriangleAlert } from "lucide-react";
import { Snow } from "@/components/snow";
import { Moon, Stars, Village } from "@/components/night";
import { SleighLayer, type SleighHandle } from "@/components/sleigh";
import { SoundToggle } from "@/components/sound-toggle";
import { PoweredBy } from "@/components/sponsors";
import { preloadBells, sleighBells } from "@/lib/sfx";
import { AdminBanner, Header } from "@/components/header";
import { SlotMachine } from "@/components/slot-machine";
import { BRIEF_REELS } from "@/components/reels";
import { BriefCards } from "@/components/brief-cards";
import { RulesCard } from "@/components/rules-card";
import { Burst } from "@/components/burst";
import { ToastProvider, useToast } from "@/components/toast";
import { api, useDrawWatch, usePoll } from "@/lib/client";
import { Loading } from "@/components/loading";
import type { Brief, TeamView } from "@/lib/game-types";

const ease = [0.65, 0, 0.35, 1] as const;

export default function SpinPage() {
  return (
    <ToastProvider>
      <Spin />
    </ToastProvider>
  );
}

function Spin() {
  const router = useRouter();
  const toast = useToast();
  const [pollMs, setPollMs] = useState<number | null>(8000);
  const { data, refresh } = usePoll<TeamView>("/api/me", pollMs);
  const [spinId, setSpinId] = useState(0);
  const [values, setValues] = useState<string[] | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [confirmRespin, setConfirmRespin] = useState(false);
  const [burst, setBurst] = useState(0);
  const [machineKey, setMachineKey] = useState(0);
  const [focus, setFocus] = useState(false);
  const [landAt, setLandAt] = useState<number[] | undefined>();
  const sleigh = useRef<SleighHandle>(null);
  const moon = useRef<HTMLDivElement>(null);
  const machine = useRef<HTMLDivElement>(null);
  const replayed = useRef(false);
  const quietLanding = useRef(false); // replay after a reload: no fireworks

  const team = data?.team;
  const brief = data?.brief ?? null;

  // Poll only while waiting on the organisers (draw opening). Everything else
  // this page changes itself, and a tab switch refetches anyway.
  const waitingForDraw = !!data && data.team.rulesAccepted && !data.brief && !data.team.isTest && (!data.state.drawOpen || data.state.drawClosed);
  // While waiting for the draw, don't poll the team's own data at all: watch the cached
  // draw switch instead and fetch the team view once, when it opens.
  const wantMs = !data ? 8000 : waitingForDraw ? null : data.team.locked ? null : 60_000;
  if (wantMs !== pollMs) setPollMs(wantMs);
  useDrawWatch(waitingForDraw, refresh);

  useEffect(() => preloadBells(), []);

  // A locked team that reloads this page goes straight to its brief.
  useEffect(() => {
    if (data && data.team.locked && !spinning && spinId === 0 && !data.team.isTest) router.replace("/brief");
  }, [data, spinning, spinId, router]);

  // Coming back mid-decision: replay the landing so the machine shows the brief.
  useEffect(() => {
    if (replayed.current || !data) return;
    replayed.current = true;
    if (data.brief && !data.team.locked) {
      quietLanding.current = true;
      // One-off replay when the first poll lands; not a render loop.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValues(toValues(data.brief));
      setSpinId((s) => s + 1);
    }
  }, [data]);

  // The show: dim the page, fly the sleigh round the moon, drop a present on
  // each reel. Plays even with reduced motion on: it is the point of the page.
  // Returns when each present lands (ms from now), or null if it can't run.
  const startSequence = () => {
    const reels = [...(machine.current?.querySelectorAll("[data-reel]") ?? [])].map((el) => el.getBoundingClientRect());
    if (!moon.current || !sleigh.current || reels.length !== 3) return null;
    setFocus(true);
    const box = new DOMRect(reels[0].left, Math.min(...reels.map((r) => r.top)), reels[2].right - reels[0].left, reels[0].height);
    const { lands } = sleigh.current.fly(moon.current.getBoundingClientRect(), box);
    sleighBells();
    return lands;
  };

  const doSpin = async () => {
    if (spinning) return;
    setConfirmRespin(false);
    setSpinning(true);
    const started = performance.now();
    const lands = startSequence();
    try {
      const r = await api<{ brief: Brief; tries: number; locked: boolean }>("/api/team/spin", {});
      const late = performance.now() - started;
      // The reels only settle once the present has dropped in.
      setLandAt(lands ? [0, 0.15, 0.3].map((d) => Math.max(0.8, (lands - late) / 1000 + 0.45 + d)) : undefined);
      setValues(toValues(r.brief));
      setSpinId((s) => s + 1);
    } catch (e) {
      sleigh.current?.cancel();
      setFocus(false);
      toast((e as Error).message, "error");
      setSpinning(false);
      refresh();
    }
  };

  const onSpinEnd = async () => {
    setTimeout(() => setFocus(false), 700);
    await refresh();
    setSpinning(false);
    if (quietLanding.current) quietLanding.current = false;
    else setBurst((b) => b + 1);
  };

  const keep = async () => {
    try {
      await api("/api/team/keep", {});
      setBurst((b) => b + 1);
      toast("Locked in. Good luck!", "good");
      setTimeout(() => router.push("/brief"), 1200);
    } catch (e) {
      toast((e as Error).message, "error");
    }
  };

  const resetTest = async () => {
    if (!team) return;
    await api("/api/admin/action", { action: "reset", teamId: team.id });
    setValues(null);
    setSpinId(0);
    setMachineKey((k) => k + 1);
    replayed.current = true;
    await refresh();
    toast("Test team reset", "good");
  };

  if (!data || !team) return <Loading />;

  const canSpin = team.rulesAccepted && !team.locked && team.tries < 2 && (team.isTest || (data.state.drawOpen && !data.state.drawClosed));
  const deciding = !!brief && !team.locked && team.tries === 1 && !spinning;
  const waiting = team.rulesAccepted && !brief && !canSpin;

  let caption: React.ReactNode = null;
  if (spinning) caption = "Spinning…";
  else if (!brief && canSpin) caption = <>Pull the lever. <b>Try 1 of 2.</b></>;
  else if (waiting && data.state.drawClosed) caption = "The draw is closed. Find an organiser: they can spin for you.";
  else if (waiting) caption = "Spinning opens when the organisers start the draw.";
  else if (deciding) caption = "Here's your brief. Keep it, or use your one respin.";
  else if (team.locked) caption = "Locked in.";

  return (
    <main className="relative min-h-dvh overflow-hidden bg-forest text-cream">
      <Snow dark density={0.8} />
      <Stars count={60} />
      <Moon ref={moon} className={`absolute top-48 right-[5%] size-14 md:top-28 md:right-[9%] md:size-24 ${focus ? "z-50" : "z-0"}`} />
      <Burst fire={burst} />
      <SleighLayer ref={sleigh} />
      <AnimatePresence>
        {focus && <motion.div key="dim" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="pointer-events-none fixed inset-0 z-40 bg-[#0c110e]/65" />}
      </AnimatePresence>
      {data.viewingAsAdmin && <AdminBanner onReset={resetTest} />}
      <Header dark team={team} right={<SoundToggle className="border-cream/20 bg-cream/5 text-cream/70 hover:text-peach" />} />
      <PoweredBy className="-mt-3 mb-2" />

      <section className={`relative mx-auto max-w-6xl px-5 pb-10 md:px-8 ${focus ? "" : "z-10"}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="text-center">
          <div className="text-xs font-semibold tracking-label text-peach">THE DRAW</div>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-6xl">
            {team.locked ? "Your brief is set" : "Spin for your brief"}
          </h1>
        </motion.div>

        {!team.rulesAccepted ? (
          <div className="mt-10">
            <RulesCard
              onAccept={async () => {
                await api("/api/team/rules", {});
                await refresh();
              }}
            />
          </div>
        ) : (
          <>
            <div className="mt-12 flex justify-center">
              <motion.div ref={machine} animate={{ scale: focus ? 1.04 : 1 }} transition={{ type: "spring", stiffness: 180, damping: 16 }} className={`relative md:pl-16 ${focus ? "z-50" : ""}`}>
                <motion.div
                  aria-hidden
                  animate={{ opacity: focus ? 1 : 0 }}
                  transition={{ duration: 0.6 }}
                  className="pointer-events-none absolute -inset-24 rounded-full bg-[radial-gradient(closest-side,rgba(226,180,107,0.35),rgba(226,180,107,0))]"
                />
              <SlotMachine
                night
                landAt={landAt}
                key={machineKey}
                reels={BRIEF_REELS}
                values={values}
                spinId={spinId}
                onPull={team.tries === 1 ? () => setConfirmRespin(true) : doSpin}
                onSpinEnd={onSpinEnd}
                leverDisabled={spinning || !canSpin}
                frozen={waiting}
              />
              </motion.div>
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={String(caption && typeof caption === "string" ? caption : team.tries + String(spinning))}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.5, ease }}
                className="mt-8 flex items-center justify-center gap-2 text-center text-cream/75"
              >
                {waiting && <span className="size-2 animate-pulse-soft rounded-full bg-clay" />}
                {caption}
              </motion.p>
            </AnimatePresence>

            {brief && !spinning && (
              <div className="mt-10">
                <BriefCards brief={brief} />
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  {deciding ? (
                    <>
                      <button onClick={keep} className="group inline-flex items-center gap-2 rounded-full bg-cream px-7 py-3.5 font-semibold text-ink transition-colors duration-500 hover:bg-clay hover:text-white">
                        <Lock className="size-4" /> Keep this brief
                      </button>
                      <button onClick={() => setConfirmRespin(true)} className="inline-flex items-center gap-2 rounded-full border border-cream/25 bg-cream/5 px-7 py-3.5 font-semibold transition-colors duration-500 hover:border-peach hover:text-peach">
                        <RotateCcw className="size-4" /> Respin (final)
                      </button>
                    </>
                  ) : (
                    team.locked && (
                      <button onClick={() => router.push("/brief")} className="group inline-flex items-center gap-2 rounded-full bg-clay px-7 py-3.5 font-semibold text-white transition-colors duration-500 hover:bg-clay-2">
                        Open my brief <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <AnimatePresence>
        {confirmRespin && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-5 backdrop-blur-sm" onClick={() => setConfirmRespin(false)}>
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.55, ease }}
              onClick={(e) => e.stopPropagation()}
              className="card max-w-md p-7 text-ink"
            >
              <TriangleAlert className="size-8 text-clay" />
              <h2 className="mt-3 font-display text-2xl font-bold">Use your respin?</h2>
              <p className="mt-2 text-muted">Your current brief disappears for good, and whatever you land on next is final. No going back.</p>
              <div className="mt-6 flex gap-3">
                <button onClick={doSpin} className="flex-1 rounded-full bg-clay py-3 font-semibold text-white transition-colors duration-500 hover:bg-clay-2">
                  Respin
                </button>
                <button onClick={() => setConfirmRespin(false)} className="flex-1 rounded-full border border-ink/15 py-3 font-semibold">
                  Keep mine
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Village className="relative mt-6 h-24 md:h-32" />
    </main>
  );
}

const toValues = (b: Brief) => [b.dataset.name, b.user.name, b.mission.name];
