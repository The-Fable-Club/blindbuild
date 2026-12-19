"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, CheckCircle2, Users, FolderGit2, Link2, Loader2, Send, Zap } from "lucide-react";
import { Snow } from "@/components/snow";
import { Scenery } from "@/components/scenery";
import { AdminBanner, Header } from "@/components/header";
import { BriefCards } from "@/components/brief-cards";
import { Burst } from "@/components/burst";
import { Loading } from "@/components/loading";
import { Candle } from "@/components/candle";
import { PoweredBy, SponsorFooter, SponsorPerks } from "@/components/sponsors";
import { Stocking } from "@/components/stocking";
import { CurveballLetter, type LetterState } from "@/components/curveball-letter";
import { preloadBells, sleighBells } from "@/lib/sfx";
import { ToastProvider, useToast } from "@/components/toast";
import { api, useNow, usePoll } from "@/lib/client";
import { eventTime, JUDGING, JUDGING_TIES, REPO_HYGIENE, TIMELINE } from "@/lib/event";
import type { TeamView } from "@/lib/game-types";

const ease = [0.65, 0, 0.35, 1] as const;
const SLOW_POLL = 5 * 60_000;
const CURVEBALL_WATCH_FROM = eventTime("12:30").getTime();
const BUILD_START = eventTime("09:30").getTime();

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
  // minutes (deadline changes). Exception: from 12:30 until the twist is
  // out, check every 30s so the lever lights up soon after release.
  const awaitingCurveball = !!data && !data.team.curveballReleased && minute >= CURVEBALL_WATCH_FROM;
  const wantMs = awaitingCurveball ? 30_000 : SLOW_POLL;
  if (wantMs !== pollMs) setPollMs(wantMs);
  const [burst, setBurst] = useState(0);
  useEffect(() => preloadBells(), []);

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
      <PoweredBy dark={false} className="-mt-3 mb-4" />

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
          <Submission key={team.id} data={data} onSaved={refresh} />
          <Timeline />
        </div>

        <SponsorPerks />

        <Judging />
      </section>
      <Scenery className="mt-10" />
      <SponsorFooter dark={false} />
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
  // 9:30 to the deadline's time today, so it is right on event day and still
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
        {done ? "TIME'S UP" : started ? "BUILD CLOCK · TIME LEFT" : "BUILD CLOCK · STARTS AT 9:30"}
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
  const [name, setName] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const stage = data.curveball && !opening ? "revealed" : team.curveballReleased ? "released" : "sealed";
  const letter: LetterState = stage === "revealed" ? "open" : opening && name ? "opening" : stage === "released" ? "ready" : "sealed";

  const open = async () => {
    if (opening) return;
    setOpening(true);
    try {
      const c = await api<{ name: string }>("/api/team/curveball", {});
      setName(c.name);
    } catch (e) {
      toastError((e as Error).message);
      setOpening(false);
    }
  };

  return (
    <section className="mt-16">
      <div className="flex items-center gap-4">
        <span className="text-xs font-semibold tracking-label text-clay">THE SNOWBALL TWIST</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="mt-6 grid items-center gap-8 rounded-[2rem] bg-blush/80 p-6 md:grid-cols-[auto_1fr] md:p-10">
        <div className="flex justify-center">
          <CurveballLetter
            state={letter}
            name={stage === "revealed" ? data.curveball?.name : (name ?? undefined)}
            onOpen={open}
            onOpened={async () => {
              sleighBells(1800);
              await onReveal();
              setOpening(false);
            }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={stage} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.6, ease }}>
            {stage === "sealed" && (
              <>
                <h2 className="font-display text-3xl font-bold">Sealed for now.</h2>
                <p className="mt-3 max-w-lg text-ink/70">
                  Your Snowball twist is revealed at 12:45 PM, after the Round 1 submission deadline. When it is, this envelope wakes up: open it to see what changes. You
                  adapt to it without starting over.
                </p>
              </>
            )}
            {stage === "released" && (
              <>
                <div className="inline-flex items-center gap-2 rounded-full bg-clay px-3 py-1 text-xs font-bold tracking-label text-white">
                  <Zap className="size-3.5" /> RELEASED
                </div>
                <h2 className="mt-3 font-display text-3xl font-bold">Your Snowball twist is here.</h2>
                <p className="mt-3 max-w-lg text-ink/70">Break the seal to take the letter out. It&apos;s yours for good: no swaps. Your product has to absorb it without starting over.</p>
                <button
                  onClick={open}
                  disabled={opening}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-clay px-6 py-3 font-semibold text-white transition-colors duration-500 hover:bg-clay-2 disabled:opacity-60"
                >
                  {opening ? <Loader2 className="size-4 animate-spin" /> : <Zap className="size-4" />} Open the envelope
                </button>
              </>
            )}
            {stage === "revealed" && data.curveball && (
              <>
                <div className="text-[10px] font-bold tracking-label text-clay">YOUR SNOWBALL TWIST</div>
                <h2 className="mt-2 font-display text-4xl font-extrabold">{data.curveball.name}</h2>
                <p className="mt-3 max-w-lg text-lg text-ink/75">{data.curveball.desc}</p>
                <p className="mt-4 text-sm text-muted">Mandatory. Your final product must handle this twist as part of the design, not a patch. Ignoring it will be penalised.</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- submission */

function WordField({ label, hint, maxWords, value, onChange, rows = 4 }: { label: string; hint?: string; maxWords: number; value: string; onChange: (v: string) => void; rows?: number }) {
  const words = value.trim().split(/\s+/).filter(Boolean).length;
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} className="field mt-1.5 resize-none" required />
      <span className={`mt-1 block text-right text-xs ${words > maxWords ? "font-semibold text-clay" : "text-muted"}`}>
        {words} / {maxWords} words
      </span>
    </label>
  );
}

const fmtIstTime = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });

function Submission({ data, onSaved }: { data: TeamView; onSaved: () => Promise<unknown> }) {
  const toast = useToast();
  const sub = data.submission;
  const nowMs = useNow(15_000);
  const r1Locked = nowMs > new Date(data.round1Deadline).getTime();
  const finalClosed = nowMs > new Date(data.deadline).getTime();
  const [previewRound, setPreviewRound] = useState<"r1" | "r2" | null>(null);
  const round: "r1" | "r2" = data.viewingAsAdmin && previewRound ? previewRound : r1Locked ? "r2" : "r1";

  const [repoUrl, setRepo] = useState(sub?.repoUrl ?? "");
  const [demoUrl, setDemo] = useState(sub?.demoUrl ?? "");
  const [github, setGithub] = useState(sub?.githubUsernames ?? "");
  const [projectTitle, setProjectTitle] = useState(sub?.projectTitle ?? "");
  const [r1Concept, setR1Concept] = useState(sub?.r1Concept ?? "");
  const [r1Novelty, setR1Novelty] = useState(sub?.r1Novelty ?? "");
  const [r1Challenge, setR1Challenge] = useState(sub?.r1Challenge ?? "");
  const [r2Twist, setR2Twist] = useState(sub?.r2Twist ?? "");
  const [r2DataFormat, setR2DataFormat] = useState(sub?.r2DataFormat ?? "");
  const [r2Tech, setR2Tech] = useState(sub?.r2Tech ?? "");
  const [r2Limits, setR2Limits] = useState(sub?.r2Limits ?? "");
  const [busy, setBusy] = useState(false);
  const [drop, setDrop] = useState(0);

  const isR1 = round === "r1";
  const roundDone = isR1 ? !!sub?.r1SubmittedAt : !!sub?.r2SubmittedAt;
  const closed = isR1 ? r1Locked && !data.viewingAsAdmin : finalClosed;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (isR1) {
        await api("/api/team/submit-r1", {
          repoUrl: repoUrl.trim(),
          githubUsernames: github,
          projectTitle,
          concept: r1Concept,
          novelty: r1Novelty,
          challenge: r1Challenge,
        });
      } else {
        await api("/api/team/submit-r2", {
          repoUrl: repoUrl.trim(),
          demoUrl: demoUrl.trim(),
          githubUsernames: github,
          twist: r2Twist,
          dataFormat: r2DataFormat,
          tech: r2Tech,
          limits: r2Limits,
        });
      }
      setDrop((d) => d + 1);
      setTimeout(() => sleighBells(1500), 900);
      toast(roundDone ? "Submission updated" : isR1 ? "Round 1 submitted! Editable until the Round 1 deadline." : "Final project submitted! You can still edit until the deadline.", "good");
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
          <div className="text-[10px] font-bold tracking-label text-clay">{isR1 ? "ROUND 1 SUBMISSION" : "FINAL ROUND SUBMISSION"}</div>
          <h2 className="mt-1 font-display text-2xl font-bold">Ship by {fmtIstTime(isR1 ? data.round1Deadline : data.deadline)}</h2>
        </div>
        <div className="flex items-center gap-3">
          {roundDone && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-xs font-semibold text-cream">
              <CheckCircle2 className="size-3.5" /> {isR1 ? "R1 submitted" : "Submitted"}
            </span>
          )}
          <Stocking filled={roundDone} drop={drop} className="w-12 shrink-0" />
        </div>
      </div>

      {data.viewingAsAdmin && (
        <div className="mt-3 inline-flex rounded-full border border-line bg-cream p-0.5 text-xs font-semibold">
          {(["r1", "r2"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setPreviewRound(r)}
              className={`rounded-full px-3 py-1 transition-colors ${round === r ? "bg-ink text-cream" : "text-muted hover:text-ink"}`}
            >
              {r === "r1" ? "Round 1" : "Final round"}
            </button>
          ))}
        </div>
      )}

      <p className="mt-2 text-sm text-muted">
        {isR1 ? "Locks at the Round 1 deadline, then the Final Round form opens here." : "Your team, members, brief, twist and Round 1 notes are attached automatically."}
      </p>

      <fieldset disabled={closed || busy} className="mt-5 space-y-4 disabled:opacity-60">
        <label className="block">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <FolderGit2 className="size-4" /> GitHub repository
          </span>
          <span className="text-xs text-muted">
            Must be <b className="text-clay">public</b>, with regular commits from the event day.
          </span>
          <input value={repoUrl} onChange={(e) => setRepo(e.target.value)} placeholder="https://github.com/your-team/project" className="field mt-1.5" required />
        </label>

        {!isR1 && (
          <label className="block">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Link2 className="size-4" /> Deployment link <span className="text-xs font-normal text-muted">(optional, preferred)</span>
            </span>
            <span className="text-xs text-muted">A live, working URL of your product if hosted.</span>
            <input value={demoUrl} onChange={(e) => setDemo(e.target.value)} placeholder="https://…" className="field mt-1.5" />
          </label>
        )}

        <label className="block">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <Users className="size-4" /> GitHub usernames of every member
          </span>
          <span className="text-xs text-muted">Separated by commas. Used for repo commit checks and sponsor prizes.</span>
          <input value={github} onChange={(e) => setGithub(e.target.value)} placeholder="e.g. asha-dev, ravi07" autoComplete="off" className="field mt-1.5" required />
        </label>

        {isR1 ? (
          <>
            <label className="block">
              <span className="text-sm font-semibold">Project title and one-line pitch</span>
              <input value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="e.g. MandiVoice — spoken price alerts for small farmers" maxLength={200} className="field mt-1.5" required />
            </label>
            <WordField
              label="What you're building"
              hint="What does your project do, and how does your user go from opening it to getting value? Mention how it uses your assigned dataset and format."
              maxWords={150}
              value={r1Concept}
              onChange={setR1Concept}
            />
            <WordField
              label="What exists & what's new"
              hint="What websites, apps or tools already exist for this user, dataset or format? Where do they fall short, and what makes yours unique?"
              maxWords={120}
              value={r1Novelty}
              onChange={setR1Novelty}
            />
            <WordField
              label="Hardest challenge with this combo"
              hint="What is the hardest challenge in combining your dataset, user and format, and how will you solve it?"
              maxWords={100}
              value={r1Challenge}
              onChange={setR1Challenge}
              rows={3}
            />
          </>
        ) : (
          <>
            <WordField
              label="How you handled the twist (and what changed since Round 1)"
              hint="How does your design meet the twist? Explain what you changed or decided because of it, and what changed since Round 1."
              maxWords={150}
              value={r2Twist}
              onChange={setR2Twist}
            />
            <WordField
              label="Data & format in practice"
              hint="Which tables and columns you used, what you computed from them, one insight you found, and why your assigned format is right for your user."
              maxWords={150}
              value={r2DataFormat}
              onChange={setR2DataFormat}
            />
            <WordField
              label="Tech & AI approach"
              hint="Your tech stack, architecture, and any AI or ML used."
              maxWords={120}
              value={r2Tech}
              onChange={setR2Tech}
              rows={3}
            />
            <WordField
              label="What's rough & what's next"
              hint="What doesn't work yet, what the data can't tell you, and what you would build next."
              maxWords={80}
              value={r2Limits}
              onChange={setR2Limits}
              rows={3}
            />
          </>
        )}

        <div className="rounded-2xl bg-clay/10 px-4 py-3 text-sm text-clay-2">
          <b>Keep your GitHub repo public and clean.</b> Regular commits from all members, clear branch names, a runnable README with dataset credit &amp; licence, and no committed secrets.
        </div>
        <button className="flex w-full items-center justify-center gap-2 rounded-full bg-clay py-3.5 font-semibold text-white transition-colors duration-500 hover:bg-clay-2">
          {busy ? <Loader2 className="size-5 animate-spin" /> : <><Send className="size-4" /> {closed ? (isR1 ? "Round 1 closed" : "Submissions closed") : roundDone ? "Update submission" : isR1 ? "Submit Round 1" : "Submit final project"}</>}
        </button>
      </fieldset>

      {!isR1 && sub?.r1SubmittedAt && (
        <details className="mt-5 rounded-2xl border border-line bg-cream/60 px-4 py-3 text-xs text-muted">
          <summary className="cursor-pointer font-semibold text-ink">View locked Round 1 submission ({sub.projectTitle || "Saved"})</summary>
          <div className="mt-3 space-y-2 leading-relaxed">
            <p><b className="text-ink">What you&apos;re building:</b> {sub.r1Concept}</p>
            <p><b className="text-ink">What exists &amp; what&apos;s new:</b> {sub.r1Novelty}</p>
            <p><b className="text-ink">Hardest challenge:</b> {sub.r1Challenge}</p>
          </div>
        </details>
      )}
    </form>
  );
}

/* ------------------------------------------------------------- timeline */

function Timeline() {
  // A progress bar down the day: each step's segment fills as time passes.
  // Uses the visitor's clock, like the build clock, so it moves on any day.
  const now = useNow(20_000);
  const at = TIMELINE.map((t) => sameTimeToday(eventTime(t.at).getTime(), now));
  const fill = (i: number) => (i === at.length - 1 ? (now >= at[i] ? 1 : 0) : Math.max(0, Math.min(1, (now - at[i]) / (at[i + 1] - at[i]))));
  const idx = at.reduce((acc, t, i) => (t <= now ? i : acc), -1);
  const done = at.filter((t) => t <= now).length;
  return (
    <div>
      <div className="text-[10px] font-bold tracking-label text-clay">THE DAY</div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="mt-1 font-display text-2xl font-bold">Timeline</h2>
          <p className="text-xs text-muted">Times are a guide and may shift a little on the day.</p>
        </div>
        <span className="text-xs font-semibold text-muted tabular-nums">
          {done} / {TIMELINE.length}
        </span>
      </div>
      <ol className="relative mt-5">
        {TIMELINE.map((t, i) => {
          const current = i === idx;
          const past = i < idx;
          const last = i === TIMELINE.length - 1;
          return (
            <motion.li
              key={t.title}
              initial={{ opacity: 0, x: 14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.04, ease }}
              className="relative pb-2 pl-10"
            >
              {/* this step's slice of the bar, down to the next dot */}
              {!last && (
                <span className="absolute top-5 bottom-0 left-[11px] w-1.5 -translate-x-1/2 overflow-hidden rounded-full bg-line">
                  <span className="block w-full origin-top rounded-full bg-clay transition-[height] duration-1000 ease-out" style={{ height: `${fill(i) * 100}%` }} />
                </span>
              )}
              <span
                className={`absolute top-3 left-[11px] z-10 grid size-5 -translate-x-1/2 place-items-center rounded-full border-2 transition-colors duration-700 ${
                  past ? "border-clay bg-clay text-white" : current ? "border-clay bg-paper" : "border-line bg-paper"
                }`}
              >
                {past && <Check className="size-3" strokeWidth={3.5} />}
                {current && <span className="size-2 rounded-full bg-clay" />}
              </span>
              {current && <span className="absolute top-2 left-[11px] size-7 -translate-x-1/2 animate-ping rounded-full bg-clay/30" />}
              <div className={`rounded-xl px-4 py-2.5 transition-colors duration-700 ${current ? "bg-forest text-cream" : past ? "opacity-55" : ""}`}>
                <div className="flex items-baseline gap-3">
                  <span className={`w-24 shrink-0 font-display text-xs font-bold tabular-nums ${current ? "text-peach" : "text-muted"}`}>
                    {fmt(t.at)}
                    {t.end ? `–${fmt(t.end)}` : ""}
                  </span>
                  <div>
                    <div className="font-semibold">{t.title}</div>
                    <div className={`text-xs ${current ? "text-cream/70" : "text-muted"}`}>{t.desc}</div>
                  </div>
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
      <h2 className="mt-1 font-display text-2xl font-bold">Two rounds, 30% + 70%</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">We judge how well your product serves the drawn user with the drawn data, plus clean GitHub hygiene.</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {JUDGING.map((round) => {
          const maxPts = Math.max(25, ...round.items.map((x) => x.pts));
          return (
            <div key={round.title} className="card p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-lg font-bold">{round.title}</h3>
                <span className="text-xs font-semibold text-muted">{round.when}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{round.intro}</p>
              <div className="mt-4 divide-y divide-line">
                {round.items.map((j, i) => (
                  <div key={j.name} className="grid grid-cols-[8.5rem_1fr_2rem] items-center gap-3 py-2.5">
                    <div className="font-display text-sm font-bold">{j.name}</div>
                    <div>
                      <div className="h-2 overflow-hidden rounded-full bg-blush">
                        <motion.div initial={{ width: 0 }} whileInView={{ width: `${(j.pts / maxPts) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.1, delay: i * 0.08, ease }} className="h-full rounded-full bg-clay" />
                      </div>
                      <div className="mt-1 text-xs text-muted">{j.q}</div>
                    </div>
                    <div className="text-right font-display text-lg font-bold">{j.pts}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="card mt-8 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-display text-lg font-bold">{REPO_HYGIENE.title}</h3>
          <span className="text-xs font-semibold text-muted">{REPO_HYGIENE.subtitle}</span>
        </div>
        <div className="mt-4 grid gap-x-8 divide-y divide-line lg:grid-cols-2 lg:divide-y-0">
          {REPO_HYGIENE.items.map((h) => (
            <div key={h.name} className="grid grid-cols-[9rem_1fr_1.75rem] items-center gap-3 border-b border-line py-2.5">
              <div className="font-display text-sm font-bold">{h.name}</div>
              <div className="text-xs text-muted">{h.detail}</div>
              <div className="text-right font-display text-base font-bold">{h.pts}</div>
            </div>
          ))}
        </div>
        <div className="mt-5 grid gap-6 border-t border-line pt-4 text-xs md:grid-cols-2">
          <div>
            <div className="font-bold tracking-label text-clay uppercase">Quick judge checklist</div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-muted">
              {REPO_HYGIENE.checklist.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-bold tracking-label text-clay uppercase">Penalties</div>
            <ul className="mt-2 space-y-1 text-muted">
              {REPO_HYGIENE.penalties.map((p) => (
                <li key={p.label} className="flex justify-between gap-3">
                  <span>{p.label}</span>
                  <b className="text-clay">{p.pts}</b>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-muted">{JUDGING_TIES}</p>
    </section>
  );
}
