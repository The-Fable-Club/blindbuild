"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, FolderGit2, Link2, Loader2, Send, Zap } from "lucide-react";
import { Snow } from "@/components/snow";
import { Scenery } from "@/components/scenery";
import { AdminBanner, Header } from "@/components/header";
import { SlotMachine } from "@/components/slot-machine";
import { CURVEBALL_REEL } from "@/components/reels";
import { BriefCards } from "@/components/brief-cards";
import { Burst } from "@/components/burst";
import { Loading } from "@/components/loading";
import { Candle } from "@/components/candle";
import { Stocking } from "@/components/stocking";
import { chime } from "@/lib/sfx";
import { ToastProvider, useToast } from "@/components/toast";
import { api, useNow, usePoll } from "@/lib/client";
import { eventTime, JUDGING, TIMELINE } from "@/lib/event";
import type { TeamView } from "@/lib/game-types";

const ease = [0.65, 0, 0.35, 1] as const;
const SLOW_POLL = 5 * 60_000;
const CURVEBALL_WATCH_FROM = eventTime("13:00").getTime();
const BUILD_START = eventTime("09:15").getTime();

export default function BriefPage() {
  return (
    <ToastProvider>
      <BriefView />
    </ToastProvider>
  );
}

function BriefView() {
  const router = useRouter();
  const toast = useToast();
  const [pollMs, setPollMs] = useState<number | null>(SLOW_POLL);
  const { data, refresh } = usePoll<TeamView>("/api/me", pollMs);
  const minute = useNow(60_000);
  // The clock runs in the browser, so the server is only asked every few
  // minutes (deadline changes). Exception: from 1 PM until the curveball is
  // out, check every 20s so the lever lights up soon after release.
  const awaitingCurveball = !!data && !data.team.curveballReleased && minute >= CURVEBALL_WATCH_FROM;
  const wantMs = awaitingCurveball ? 20_000 : SLOW_POLL;
  if (wantMs !== pollMs) setPollMs(wantMs);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    if (data && !data.brief) router.replace("/spin");
  }, [data, router]);

  if (!data?.brief) return <Loading />;
  const { team, brief } = data;

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <Snow density={0.6} />
      <Burst fire={burst} />
      {data.viewingAsAdmin && (
        <AdminBanner
          onReset={async () => {
            await api("/api/admin/action", { action: "reset", teamId: team.id });
            router.push("/spin");
          }}
        />
      )}
      <Header team={team} />

      <section className="relative z-10 mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
            <div className="text-xs font-semibold tracking-label text-clay">YOUR BRIEF · {team.id}</div>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-6xl">{team.name}</h1>
            {team.members.length > 0 && <p className="mt-2 text-muted">{team.members.join(" · ")}</p>}
          </motion.div>
          <Countdown deadline={data.deadline} />
        </div>

        <div className="mt-8">
          <BriefCards brief={brief} />
        </div>

        <Curveball
          data={data}
          onReveal={async () => {
            setBurst((b) => b + 1);
            await refresh();
          }}
          toastError={(m) => toast(m, "error")}
        />

        <div className="mt-16 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <Submission data={data} onSaved={refresh} />
          <Timeline />
        </div>

        <Judging />
      </section>
      <Scenery className="mt-10" />
    </main>
  );
}

/* ------------------------------------------------------------ countdown */

const DAY = 864e5;
const IST = 5.5 * 3.6e6;
/** The same IST time of day as `t`, on today's IST date. */
const sameTimeToday = (t: number, now: number) => Math.floor((now + IST) / DAY) * DAY - IST + ((t + IST) % DAY);

function Countdown({ deadline }: { deadline: string }) {
  // Runs entirely in the browser, on the visitor's own clock. It counts from
  // 9:15 to the deadline's time today, so it is right on event day and still
  // runs when someone opens the page on any other day.
  const now = useNow(250);
  const start = sameTimeToday(BUILD_START, now);
  const end = sameTimeToday(new Date(deadline).getTime(), now);
  const started = now >= start;
  const left = Math.max(0, end - Math.max(now, start));
  const done = left <= 0;
  const progress = started ? Math.min(1, (now - start) / Math.max(1, end - start)) : 0;
  const h = Math.floor(left / 3.6e6);
  const m = Math.floor((left % 3.6e6) / 6e4);
  const sec = Math.floor((left % 6e4) / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const tone = done ? "bg-ink text-cream" : started && left < 30 * 6e4 ? "bg-clay text-white" : "bg-forest text-cream";
  const share = started ? left / Math.max(1, end - start) : 1;
  return (
    <motion.div layout className={`flex min-w-[15rem] items-end gap-4 overflow-hidden rounded-[1.25rem] py-3 pr-4 pl-6 transition-colors duration-700 ${tone}`}>
      <div className="flex-1 pt-1">
      <div className="flex items-center gap-2 text-[10px] font-bold tracking-label opacity-85">
        {!started && <span className="size-1.5 animate-pulse-soft rounded-full bg-peach" />}
        {done ? "TIME'S UP" : started ? "BUILD CLOCK · TIME LEFT" : "BUILD CLOCK · STARTS AT 9:15"}
      </div>
      <div className="mt-1 font-display text-4xl font-bold tabular-nums">
        {pad(h)}:{pad(m)}
        <span className="text-2xl opacity-70">:{pad(sec)}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
        <div className="h-full rounded-full bg-peach transition-[width] duration-300 ease-linear" style={{ width: `${progress * 100}%` }} />
      </div>
      </div>
      <Candle left={share} urgent={started && !done && left < 30 * 6e4} className="h-28 w-10 shrink-0" />
    </motion.div>
  );
}

/* ------------------------------------------------------------ curveball */

function Curveball({ data, onReveal, toastError }: { data: TeamView; onReveal: () => Promise<void>; toastError: (m: string) => void }) {
  const { team } = data;
  const [spinId, setSpinId] = useState(0);
  const [values, setValues] = useState<string[] | null>(null);
  const [spinning, setSpinning] = useState(false);
  const stage = data.curveball && !spinning ? "revealed" : team.curveballReleased ? "released" : "sealed";

  const pull = async () => {
    if (spinning) return;
    setSpinning(true);
    try {
      const c = await api<{ name: string }>("/api/team/curveball", {});
      setValues([c.name]);
      setSpinId((x) => x + 1);
    } catch (e) {
      toastError((e as Error).message);
      setSpinning(false);
    }
  };

  return (
    <section className="mt-16">
      <div className="flex items-center gap-4">
        <span className="text-xs font-semibold tracking-label text-clay">THE CURVEBALL</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="mt-6 grid items-center gap-8 rounded-[2rem] bg-blush/80 p-6 md:grid-cols-[auto_1fr] md:p-10">
        <div className="flex justify-center">
          {stage === "revealed" ? (
            <Envelope open />
          ) : stage === "released" ? (
            <SlotMachine
              compact
              reels={CURVEBALL_REEL}
              values={values}
              spinId={spinId}
              onPull={pull}
              leverDisabled={spinning}
              onSpinEnd={async () => {
                await onReveal();
                setTimeout(() => setSpinning(false), 900);
              }}
            />
          ) : (
            <Envelope />
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={stage} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.6, ease }}>
            {stage === "sealed" && (
              <>
                <h2 className="font-display text-3xl font-bold">Sealed for now.</h2>
                <p className="mt-3 max-w-lg text-ink/70">
                  Around <b>1:30 PM</b>, right after lunch, the organisers release your curveball. A second lever appears here: pull it to find out what changes. It
                  changes <i>how</i> you build, not <i>what</i>.
                </p>
              </>
            )}
            {stage === "released" && (
              <>
                <div className="inline-flex items-center gap-2 rounded-full bg-clay px-3 py-1 text-xs font-bold tracking-label text-white">
                  <Zap className="size-3.5" /> RELEASED
                </div>
                <h2 className="mt-3 font-display text-3xl font-bold">Your curveball is here.</h2>
                <p className="mt-3 max-w-lg text-ink/70">Pull the lever. One pull, no respin. Your product has to absorb it without starting over.</p>
              </>
            )}
            {stage === "revealed" && data.curveball && (
              <>
                <div className="text-[10px] font-bold tracking-label text-clay">YOUR CURVEBALL</div>
                <h2 className="mt-2 font-display text-4xl font-extrabold">{data.curveball.name}</h2>
                <p className="mt-3 max-w-lg text-lg text-ink/75">{data.curveball.desc}</p>
                <p className="mt-4 text-sm text-muted">Mandatory. The final product must satisfy your brief and this curveball. Checkpoint 2 at 2:30 PM.</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

function Envelope({ open = false }: { open?: boolean }) {
  return (
    <div className={`relative h-40 w-56 ${open ? "" : "animate-float"}`} style={{ perspective: 600 }}>
      <div className="absolute inset-0 rounded-2xl bg-paper shadow-[0_20px_40px_-18px_rgba(30,38,33,0.45)]" />
      <div className="absolute inset-x-0 bottom-0 h-full rounded-2xl" style={{ background: "linear-gradient(155deg, transparent 49.5%, #efe5d9 50%), linear-gradient(-155deg, transparent 49.5%, #f3ebe1 50%)" }} />
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 origin-top"
        initial={false}
        animate={{ rotateX: open ? 180 : 0 }}
        transition={{ duration: 0.9, ease }}
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className="h-full w-full bg-cream-2" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
      </motion.div>
      {!open && (
        <div className="absolute top-1/2 left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-clay text-xl text-white shadow-md">❄</div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------- submission */

function Submission({ data, onSaved }: { data: TeamView; onSaved: () => Promise<unknown> }) {
  const toast = useToast();
  const [repoUrl, setRepo] = useState(data.submission?.repoUrl ?? "");
  const [demoUrl, setDemo] = useState(data.submission?.demoUrl ?? "");
  const [note, setNote] = useState(data.submission?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [drop, setDrop] = useState(0);
  const words = note.trim().split(/\s+/).filter(Boolean).length;
  const closed = new Date(data.deadline).getTime() < new Date(data.now).getTime();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/team/submit", { repoUrl: repoUrl.trim(), demoUrl: demoUrl.trim(), note });
      setDrop((d) => d + 1);
      chime([1568, 2093], [1000, 1150]);
      toast(data.submission ? "Submission updated" : "Submitted! You can still edit until the deadline.", "good");
      await onSaved();
    } catch (err) {
      toast((err as Error).message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="card p-6 md:p-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold tracking-label text-clay">SUBMISSION</div>
          <h2 className="mt-1 font-display text-2xl font-bold">Ship it by 3:15 PM</h2>
        </div>
        <div className="flex items-center gap-3">
          {data.submission && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-xs font-semibold text-cream">
              <CheckCircle2 className="size-3.5" /> Submitted
            </span>
          )}
          <Stocking filled={!!data.submission} drop={drop} className="w-12 shrink-0" />
        </div>
      </div>
      <p className="mt-2 text-sm text-muted">Your team, brief and curveball are attached automatically.</p>

      <fieldset disabled={closed || busy} className="mt-5 space-y-4 disabled:opacity-60">
        <label className="block">
          <span className="flex items-center gap-2 text-sm font-semibold"><FolderGit2 className="size-4" /> GitHub repository</span>
          <span className="text-xs text-muted">Public, with commits from today.</span>
          <input value={repoUrl} onChange={(e) => setRepo(e.target.value)} placeholder="https://github.com/your-team/project" className="field mt-1.5" required />
        </label>
        <label className="block">
          <span className="flex items-center gap-2 text-sm font-semibold"><Link2 className="size-4" /> Live link or screen recording</span>
          <span className="text-xs text-muted">A deployed link, or a 1–2 minute video (Drive, YouTube unlisted…).</span>
          <input value={demoUrl} onChange={(e) => setDemo(e.target.value)} placeholder="https://…" className="field mt-1.5" required />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">What it does and how AI is used</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={5} className="field mt-1.5 resize-none" required />
          <span className={`mt-1 block text-right text-xs ${words > 100 ? "font-semibold text-clay" : "text-muted"}`}>{words} / 100 words</span>
        </label>
        <button className="flex w-full items-center justify-center gap-2 rounded-full bg-clay py-3.5 font-semibold text-white transition-colors duration-500 hover:bg-clay-2">
          {busy ? <Loader2 className="size-5 animate-spin" /> : <><Send className="size-4" /> {closed ? "Submissions closed" : data.submission ? "Update submission" : "Submit"}</>}
        </button>
      </fieldset>
    </form>
  );
}

/* ------------------------------------------------------------- timeline */

function Timeline() {
  const now = useNow(30_000);
  const idx = TIMELINE.reduce((acc, t, i) => (eventTime(t.at).getTime() <= now ? i : acc), -1);
  return (
    <div>
      <div className="text-[10px] font-bold tracking-label text-clay">THE DAY</div>
      <h2 className="mt-1 font-display text-2xl font-bold">Timeline</h2>
      <ol className="relative mt-5 space-y-2 border-l border-line pl-6">
        {TIMELINE.map((t, i) => {
          const current = i === idx;
          const past = i < idx;
          return (
            <motion.li
              key={t.title}
              initial={{ opacity: 0, x: 14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.04, ease }}
              className={`relative rounded-xl px-4 py-2.5 transition-colors duration-700 ${current ? "bg-forest text-cream" : past ? "opacity-50" : ""}`}
            >
              <span className={`absolute top-4 -left-[31px] size-2.5 rounded-full ring-4 ring-cream ${current ? "bg-clay" : t.key ? "bg-clay/70" : "bg-line"}`} />
              {current && <span className="absolute top-3.5 -left-[34px] size-4 animate-ping rounded-full bg-clay/40" />}
              <div className="flex items-baseline gap-3">
                <span className={`w-24 shrink-0 font-display text-xs font-bold tabular-nums ${current ? "text-peach" : "text-muted"}`}>
                  {fmt(t.at)}{t.end ? `–${fmt(t.end)}` : ""}
                </span>
                <div>
                  <div className="font-semibold">{t.title}</div>
                  <div className={`text-xs ${current ? "text-cream/70" : "text-muted"}`}>{t.desc}</div>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

const fmt = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`;
};

/* -------------------------------------------------------------- judging */

function Judging() {
  return (
    <section className="mt-16">
      <div className="text-[10px] font-bold tracking-label text-clay">HOW YOU&apos;RE JUDGED</div>
      <h2 className="mt-1 font-display text-2xl font-bold">Out of 100</h2>
      <div className="mt-5 divide-y divide-line">
        {JUDGING.map((j, i) => (
          <div key={j.name} className="grid grid-cols-[9rem_1fr_2.5rem] items-center gap-4 py-3 md:grid-cols-[12rem_1fr_3rem]">
            <div className="font-display text-sm font-bold">{j.name}</div>
            <div>
              <div className="h-2 overflow-hidden rounded-full bg-blush">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${(j.pts / 25) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.1, delay: i * 0.08, ease }} className="h-full rounded-full bg-clay" />
              </div>
              <div className="mt-1 text-xs text-muted">{j.q}</div>
            </div>
            <div className="text-right font-display text-xl font-bold">{j.pts}</div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">Ties go to User fit, then Curveball handling.</p>
    </section>
  );
}
