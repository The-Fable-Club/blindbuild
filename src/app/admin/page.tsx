"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, Download, Eye, KeyRound, LogOut, Pause, Play, Plus, RotateCcw, Search, Square, Timer, Zap } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { Loading } from "@/components/loading";
import { ToastProvider, useToast } from "@/components/toast";
import { Contingency } from "@/components/contingency";
import { api, logout, usePoll } from "@/lib/client";
import type { SubmissionData } from "@/lib/game-types";

const ease = [0.65, 0, 0.35, 1] as const;

type Combo = {
  id: number;
  dataset: string;
  dataset_desc: string;
  dataset_url: string | null;
  target_user: string;
  user_desc: string;
  mission: string;
  mission_desc: string;
  curveball: string;
  curveball_desc: string;
  heldBy?: string | null;
};
type TeamRow = {
  id: string;
  name: string;
  members: string[];
  isTest: boolean;
  rulesAccepted: boolean;
  tries: number;
  locked: boolean;
  curveballReleased: boolean;
  curveballRevealed: boolean;
  spunAt: string | null;
  submitExtension: string | null;
  combo: Combo | null;
  submission: SubmissionData | null;
};
type Overview = {
  username: string;
  now: string;
  state: { drawOpen: boolean; drawClosed: boolean; round1Deadline: string; submitDeadline: string };
  teams: TeamRow[];
  combos: Combo[];
  admins: string[];
};

export default function AdminPage() {
  return (
    <ToastProvider>
      <Admin />
    </ToastProvider>
  );
}

function Admin() {
  const toast = useToast();
  const { data, refresh } = usePoll<Overview>("/api/admin/overview", 10_000);
  const [tab, setTab] = useState<"teams" | "submissions" | "combos" | "add" | "admins" | "help">("teams");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const act = async (body: Record<string, unknown>, ok?: string) => {
    try {
      const r = await api<Record<string, unknown>>("/api/admin/action", body);
      if (ok) toast(ok, "good");
      await refresh();
      return r;
    } catch (e) {
      toast((e as Error).message, "error");
      return null;
    }
  };

  // Say how many teams actually got the twist; 0 is a warning, not a success.
  const release = async (teams: "all" | string[]) => {
    const r = await act({ action: "release", teams });
    if (!r) return;
    const n = Number(r.released ?? 0);
    toast(n ? `Twist released to ${n} team${n === 1 ? "" : "s"}` : "Released to 0 teams. Nobody has a brief yet, or they already have the twist (test teams are skipped by 'all').", n ? "good" : "error");
  };

  if (!data) return <Loading />;
  const real = data.teams.filter((t) => !t.isTest);
  const stats = [
    { k: "Teams", v: real.length },
    { k: "Rules OK", v: real.filter((t) => t.rulesAccepted).length },
    { k: "Spun", v: real.filter((t) => t.combo).length },
    { k: "Locked", v: real.filter((t) => t.locked).length },
    { k: "Twist out", v: real.filter((t) => t.curveballReleased).length },
    { k: "Twist seen", v: real.filter((t) => t.curveballRevealed).length },
    { k: "R1 done", v: real.filter((t) => t.submission?.r1SubmittedAt).length },
    { k: "Final done", v: real.filter((t) => t.submission?.r2SubmittedAt).length },
    { k: "Briefs free", v: data.combos.filter((c) => !c.heldBy).length },
  ];
  const drawLabel = data.state.drawClosed ? "Closed" : data.state.drawOpen ? "Open" : "Not open";

  return (
    <main className="min-h-dvh bg-cream pb-20">
      <header className="sticky top-0 z-30 border-b border-line bg-cream/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-8">
          <div className="flex items-center gap-4">
            <Wordmark />
            <span className="rounded-full bg-ink px-3 py-1 text-[10px] font-bold tracking-label text-cream">ADMIN</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link href="/spin" className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 font-semibold transition-colors duration-500 hover:text-clay">
              <Eye className="size-4" /> View as team
            </Link>
            <span className="hidden px-2 text-muted md:inline">@{data.username}</span>
            <button onClick={logout} className="grid size-9 place-items-center rounded-full border border-line bg-paper text-muted hover:text-clay" aria-label="Log out">
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {stats.map((s, i) => (
            <motion.div key={s.k} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.6, ease }} className="card px-4 py-3">
              <div className="text-[10px] font-bold tracking-[0.16em] text-muted uppercase">{s.k}</div>
              <div className="font-display text-2xl font-bold tabular-nums">{s.v}</div>
            </motion.div>
          ))}
        </div>

        {/* controls */}
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          <div className="rounded-[1.25rem] bg-forest p-5 text-cream">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-bold tracking-label text-peach">THE DRAW</div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${data.state.drawOpen ? "bg-clay text-white" : "bg-cream/15"}`}>{drawLabel}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {!data.state.drawOpen && !data.state.drawClosed && (
                <CtlButton onClick={() => act({ action: "draw", mode: "open" }, "Spinning is open")} icon={<Play className="size-4" />} strong>
                  Open spinning
                </CtlButton>
              )}
              {data.state.drawOpen && (
                <CtlButton onClick={() => act({ action: "draw", mode: "pause" }, "Spinning paused")} icon={<Pause className="size-4" />}>
                  Pause
                </CtlButton>
              )}
              {!data.state.drawClosed && (
                <CtlButton
                  onClick={() => confirm("Close the draw? Every team that has spun gets locked on its current brief.") && act({ action: "draw", mode: "close" }, "Draw closed, briefs locked")}
                  icon={<Square className="size-4" />}
                >
                  Close draw
                </CtlButton>
              )}
              {data.state.drawClosed && (
                <CtlButton onClick={() => act({ action: "draw", mode: "reopen" }, "Draw reopened (paused)")} icon={<RotateCcw className="size-4" />}>
                  Reopen
                </CtlButton>
              )}
            </div>
          </div>

          <div className="rounded-[1.25rem] bg-clay p-5 text-white">
            <div className="text-[10px] font-bold tracking-label text-white/80">SNOWBALL TWISTS</div>
            <div className="mt-4 flex flex-wrap gap-2">
              <CtlButton onClick={() => confirm("Release the Snowball twist to every team that has a brief?") && release("all")} icon={<Zap className="size-4" />} strong light>
                Release to all
              </CtlButton>
              <CtlButton
                disabled={!selected.size}
                onClick={() => release([...selected]).then(() => setSelected(new Set()))}
                icon={<Zap className="size-4" />}
                light
              >
                Release to selected ({selected.size})
              </CtlButton>
            </div>
          </div>

          <DeadlineCard
            round1Deadline={data.state.round1Deadline}
            deadline={data.state.submitDeadline}
            onSet={(when, round) => act({ action: "deadline", when, round }, round === "r1" ? "Round 1 deadline updated" : "Final deadline updated")}
          />
        </div>

        {/* tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {(
            [
              ["teams", `Teams (${real.length})`],
              ["submissions", `Submissions (${real.filter((t) => t.submission).length})`],
              ["combos", `Briefs (${data.combos.length})`],
              ["add", "Add team"],
              ["admins", `Admins (${data.admins?.length ?? 0})`],
              ["help", "Contingency"],
            ] as const
          ).map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`relative rounded-full px-5 py-2 text-sm font-semibold transition-colors duration-500 ${tab === k ? "text-cream" : "text-ink/70 hover:text-ink"}`}>
              {tab === k && <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: 0.5, ease }} />}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease }} className="mt-4">
            {tab === "teams" && <TeamsTable teams={data.teams} selected={selected} setSelected={setSelected} act={act} />}
            {tab === "submissions" && <Submissions teams={real} />}
            {tab === "combos" && <Combos combos={data.combos} act={act} />}
            {tab === "add" && <AddTeam act={act} />}
            {tab === "admins" && <Admins admins={data.admins ?? []} me={data.username} act={act} />}
            {tab === "help" && <Contingency />}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}

function CtlButton({ children, icon, onClick, strong, light, disabled }: { children: React.ReactNode; icon?: React.ReactNode; onClick: () => unknown; strong?: boolean; light?: boolean; disabled?: boolean }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-500 disabled:opacity-40 ${
        strong ? (light ? "bg-white text-clay hover:bg-cream" : "bg-clay text-white hover:bg-clay-2") : light ? "bg-white/15 hover:bg-white/25" : "bg-cream/10 hover:bg-cream/20"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function DeadlineRow({ label, iso, onSet }: { label: string; iso: string; onSet: (iso: string) => void }) {
  const [edit, setEdit] = useState(false);
  const local = toIstInput(iso);
  const [val, setVal] = useState(local);
  return (
    <div>
      <div className="text-[10px] font-bold tracking-label text-clay">{label}</div>
      {edit ? (
        <div className="mt-2 flex gap-2">
          <input type="datetime-local" value={val} onChange={(e) => setVal(e.target.value)} className="field py-1.5 text-sm" />
          <button
            onClick={() => {
              onSet(`${val}:00+05:30`);
              setEdit(false);
            }}
            className="rounded-full bg-ink px-4 text-sm font-semibold text-cream"
          >
            Save
          </button>
        </div>
      ) : (
        <div className="mt-1 flex items-center justify-between">
          <div className="font-display text-lg font-bold">{fmtIst(iso, true)}</div>
          <button onClick={() => (setVal(local), setEdit(true))} className="text-sm font-semibold text-clay underline-offset-4 hover:underline">
            Change
          </button>
        </div>
      )}
    </div>
  );
}

function DeadlineCard({ round1Deadline, deadline, onSet }: { round1Deadline: string; deadline: string; onSet: (iso: string, round: "r1" | "final") => void }) {
  return (
    <div className="card space-y-3 p-5">
      <DeadlineRow label="ROUND 1 DEADLINE (IST)" iso={round1Deadline} onSet={(w) => onSet(w, "r1")} />
      <DeadlineRow label="FINAL DEADLINE (IST)" iso={deadline} onSet={(w) => onSet(w, "final")} />
      <p className="border-t border-line pt-2.5 text-xs text-muted">Round 2 opens once Round 1 locks. Team clocks count down to Final on their own.</p>
    </div>
  );
}

/* ---------------------------------------------------------------- teams */

function Status({ t }: { t: TeamRow }) {
  const chip = (text: string, cls: string) => <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${cls}`}>{text}</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {!t.combo && chip(t.rulesAccepted ? "ready to spin" : "rules not accepted", "bg-line text-muted")}
      {t.combo && chip(t.locked ? "locked" : `try ${t.tries}/2`, t.locked ? "bg-ink text-cream" : "bg-peach text-clay-2")}
      {t.curveballRevealed ? chip("twist seen", "bg-clay text-white") : t.curveballReleased ? chip("twist out", "bg-peach text-clay-2") : null}
      {t.submission?.r1SubmittedAt && chip("R1", "bg-forest text-cream")}
      {t.submission?.r2SubmittedAt && chip("Final", "bg-pine text-white")}
    </div>
  );
}

function TeamsTable({ teams, selected, setSelected, act }: { teams: TeamRow[]; selected: Set<string>; setSelected: (s: Set<string>) => void; act: (b: Record<string, unknown>, ok?: string) => Promise<Record<string, unknown> | null> }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const shown = useMemo(() => {
    const s = q.toLowerCase();
    return teams.filter((t) => !s || [t.id, t.name, ...t.members, t.combo?.dataset, t.combo?.target_user, t.combo?.mission].join(" ").toLowerCase().includes(s));
  }, [teams, q]);
  const toggle = (id: string) => {
    const n = new Set(selected);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setSelected(n);
  };

  return (
    <div>
      <div className="relative max-w-sm">
        <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search teams, members, briefs…" className="field pl-10 text-sm" />
      </div>
      <div className="mt-3 overflow-hidden rounded-[1.25rem] border border-line bg-paper">
        {shown.map((t) => (
          <div key={t.id} className="border-b border-line last:border-0">
            <div className="grid cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 transition-colors duration-300 hover:bg-blush/50 md:grid-cols-[auto_14rem_1fr_auto]" onClick={() => setOpen(open === t.id ? null : t.id)}>
              <input type="checkbox" checked={selected.has(t.id)} onClick={(e) => e.stopPropagation()} onChange={() => toggle(t.id)} className="size-4 accent-[#c4643b]" disabled={!t.combo} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold">{t.id}</span>
                  {t.isTest && <span className="rounded bg-ink px-1.5 text-[9px] font-bold text-cream">TEST</span>}
                </div>
                <div className="truncate text-sm">{t.name}</div>
                <div className="mt-1 md:hidden"><Status t={t} /></div>
              </div>
              <div className="hidden min-w-0 md:block">
                {t.combo ? (
                  <div className="truncate text-sm">
                    <b>{t.combo.dataset}</b> · {t.combo.target_user} · <span className="text-clay">{t.combo.mission}</span>
                    <span className="text-muted"> · ⚡ {t.combo.curveball}</span>
                  </div>
                ) : (
                  <div className="text-sm text-muted">No brief yet</div>
                )}
                <div className="mt-1"><Status t={t} /></div>
              </div>
              <ChevronDown className={`size-4 text-muted transition-transform duration-500 ${open === t.id ? "rotate-180" : ""}`} />
            </div>
            <AnimatePresence initial={false}>
              {open === t.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease }} className="overflow-hidden">
                  <TeamDetail t={t} act={act} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
        {!shown.length && <div className="p-6 text-center text-sm text-muted">No teams match.</div>}
      </div>
    </div>
  );
}

function TeamDetail({ t, act }: { t: TeamRow; act: (b: Record<string, unknown>, ok?: string) => Promise<Record<string, unknown> | null> }) {
  const [pw, setPw] = useState<string | null>(null);
  return (
    <div className="grid gap-5 bg-blush/40 px-5 py-5 md:grid-cols-[1fr_auto]">
      <div className="space-y-3 text-sm">
        <div><span className="text-muted">Members:</span> {t.members.join(", ") || "—"}</div>
        {t.combo ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <Field k="Dataset" v={t.combo.dataset} />
            <Field k="User" v={t.combo.target_user} />
            <Field k="Format" v={t.combo.mission} />
            <Field k={`Curveball${t.curveballRevealed ? " (seen)" : t.curveballReleased ? " (released)" : " (sealed)"}`} v={t.combo.curveball} />
          </div>
        ) : (
          <div className="text-muted">Hasn&apos;t spun yet. Rules {t.rulesAccepted ? "accepted" : "not accepted"}.</div>
        )}
        {t.submission && (
          <div className="space-y-1.5 rounded-xl bg-paper p-3 text-xs">
            <div className="text-[10px] font-bold tracking-label text-clay">
              SUBMISSION · {t.submission.r1SubmittedAt ? `R1 ${fmtIst(t.submission.r1UpdatedAt)}` : ""}
              {t.submission.r1SubmittedAt && t.submission.r2SubmittedAt ? " · " : ""}
              {t.submission.r2SubmittedAt ? `Final ${fmtIst(t.submission.r2UpdatedAt)}` : ""}
            </div>
            {t.submission.projectTitle && <div className="text-sm font-semibold">{t.submission.projectTitle}</div>}
            <a className="block truncate text-clay underline" href={t.submission.repoUrl} target="_blank" rel="noreferrer">{t.submission.repoUrl}</a>
            {t.submission.demoUrl && <a className="block truncate text-clay underline" href={t.submission.demoUrl} target="_blank" rel="noreferrer">{t.submission.demoUrl}</a>}
            {t.submission.githubUsernames && <p className="text-muted">GitHub: {t.submission.githubUsernames}</p>}
            <SubmissionAnswers s={t.submission} />
          </div>
        )}
        <div className="text-xs text-muted">
          Spun {fmtIst(t.spunAt)}
          {t.submitExtension && <> · deadline extended to {fmtIst(t.submitExtension)}</>}
        </div>
        {pw && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-ink px-3 py-2 font-mono text-cream">
            <KeyRound className="size-4 text-peach" /> New password: <b>{pw}</b>
          </div>
        )}
      </div>
      <div className="flex flex-wrap content-start gap-2 md:w-56 md:flex-col">
        {!t.locked && t.tries < 2 && (
          <SmallBtn onClick={() => act({ action: "spinFor", teamId: t.id }, `Spun for ${t.id}`)}>
            <Play className="size-3.5" /> Spin for team
          </SmallBtn>
        )}
        {t.combo && !t.curveballReleased && (
          <SmallBtn onClick={() => act({ action: "release", teams: [t.id] }, `Twist released to ${t.id}`)}>
            <Zap className="size-3.5" /> Release twist
          </SmallBtn>
        )}
        <SmallBtn onClick={() => act({ action: "extend", teamId: t.id, minutes: 10 }, `${t.id}: deadline +10 min`)}>
          <Timer className="size-3.5" /> Deadline +10 min
        </SmallBtn>
        <SmallBtn
          onClick={async () => {
            if (!confirm(`New password for ${t.id}? The old one stops working.`)) return;
            const r = await act({ action: "resetPassword", teamId: t.id });
            if (r?.password) setPw(String(r.password));
          }}
        >
          <KeyRound className="size-3.5" /> New password
        </SmallBtn>
        <SmallBtn danger onClick={() => confirm(`Reset ${t.id}? Their brief, tries, twist and submission are wiped.`) && act({ action: "reset", teamId: t.id }, `${t.id} reset`)}>
          <RotateCcw className="size-3.5" /> Reset team
        </SmallBtn>
      </div>
    </div>
  );
}

const Field = ({ k, v }: { k: string; v: string }) => (
  <div className="rounded-xl bg-paper px-3 py-2">
    <div className="text-[10px] font-bold tracking-[0.16em] text-muted uppercase">{k}</div>
    <div className="font-semibold">{v}</div>
  </div>
);

function SmallBtn({ children, onClick, danger }: { children: React.ReactNode; onClick: () => unknown; danger?: boolean }) {
  return (
    <button onClick={onClick} className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-500 ${danger ? "border-clay/40 text-clay hover:bg-clay hover:text-white" : "border-line bg-paper hover:border-ink"}`}>
      {children}
    </button>
  );
}

/* ---------------------------------------------------------- submissions */

function SubmissionAnswers({ s }: { s: SubmissionData }) {
  const rows = [
    ["R1 Concept", s.r1Concept],
    ["R1 Novelty", s.r1Novelty],
    ["R1 Challenge", s.r1Challenge],
    ["Twist & changes", s.r2Twist],
    ["Data & format", s.r2DataFormat],
    ["Tech & AI", s.r2Tech],
    ["Limits & next", s.r2Limits],
    ["Legacy note", s.note],
  ].filter(([, v]) => v);
  return (
    <div className="space-y-1.5 pt-1 text-xs">
      {rows.map(([k, v]) => (
        <p key={k} className="text-muted">
          <b className="text-ink">{k}:</b> {v}
        </p>
      ))}
    </div>
  );
}

function Submissions({ teams }: { teams: TeamRow[] }) {
  const done = teams.filter((t) => t.submission);
  const exportCsv = () => {
    const head = [
      "team_id",
      "team",
      "members",
      "github_usernames",
      "dataset",
      "user",
      "format",
      "twist",
      "project_title",
      "repo",
      "deployment",
      "r1_concept",
      "r1_novelty",
      "r1_challenge",
      "r1_updated_at",
      "r2_twist",
      "r2_data_format",
      "r2_tech",
      "r2_limits",
      "r2_updated_at",
    ];
    const rows = teams.map((t) => [
      t.id,
      t.name,
      t.members.join("; "),
      t.submission?.githubUsernames,
      t.combo?.dataset,
      t.combo?.target_user,
      t.combo?.mission,
      t.combo?.curveball,
      t.submission?.projectTitle,
      t.submission?.repoUrl,
      t.submission?.demoUrl,
      t.submission?.r1Concept,
      t.submission?.r1Novelty,
      t.submission?.r1Challenge,
      t.submission?.r1UpdatedAt,
      t.submission?.r2Twist,
      t.submission?.r2DataFormat,
      t.submission?.r2Tech,
      t.submission?.r2Limits,
      t.submission?.r2UpdatedAt,
    ]);
    const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "blindbuild-teams.csv";
    a.click();
  };
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{done.length} of {teams.length} teams have submitted.</p>
        <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream">
          <Download className="size-4" /> Export CSV (all teams)
        </button>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {done.map((t, i) => {
          const s = t.submission!;
          return (
            <motion.div key={t.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.5, ease }} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[10px] font-bold tracking-label text-clay">{t.id}</div>
                  <div className="font-display text-lg font-bold">{s.projectTitle || t.name}</div>
                  {s.projectTitle && <div className="text-xs text-muted">{t.name}</div>}
                </div>
                <div className="flex flex-col items-end gap-1 text-right text-xs text-muted">
                  <div className="flex gap-1">
                    {s.r1SubmittedAt && <span className="rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold text-cream">R1</span>}
                    {s.r2SubmittedAt && <span className="rounded-full bg-pine px-2 py-0.5 text-[10px] font-bold text-white">Final</span>}
                  </div>
                  <span>{fmtIst(s.r2UpdatedAt ?? s.r1UpdatedAt ?? s.updatedAt)}</span>
                </div>
              </div>
              <div className="mt-2 text-xs text-muted">
                {t.combo?.dataset} · {t.combo?.target_user} · {t.combo?.mission} · ⚡ {t.combo?.curveball}
              </div>
              <SubmissionAnswers s={s} />
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <a href={s.repoUrl} target="_blank" rel="noreferrer" className="rounded-full bg-forest px-3 py-1 font-semibold text-cream">Repo</a>
                {s.demoUrl && <a href={s.demoUrl} target="_blank" rel="noreferrer" className="rounded-full bg-clay px-3 py-1 font-semibold text-white">Deployment</a>}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- combos */

function Combos({ combos, act }: { combos: Combo[]; act: (b: Record<string, unknown>, ok?: string) => Promise<Record<string, unknown> | null> }) {
  const [edit, setEdit] = useState<number | null>(null);
  return (
    <div className="overflow-hidden rounded-[1.25rem] border border-line bg-paper">
      <div className="hidden grid-cols-[3rem_1fr_1fr_1fr_1fr_6rem] gap-3 border-b border-line px-4 py-2 text-[10px] font-bold tracking-[0.16em] text-muted uppercase md:grid">
        <span>#</span><span>Dataset</span><span>User</span><span>Format</span><span>Twist</span><span>Held by</span>
      </div>
      {combos.map((c) => (
        <div key={c.id} className="border-b border-line last:border-0">
          <button onClick={() => setEdit(edit === c.id ? null : c.id)} className="grid w-full grid-cols-[3rem_1fr] gap-3 px-4 py-2.5 text-left text-sm transition-colors duration-300 hover:bg-blush/50 md:grid-cols-[3rem_1fr_1fr_1fr_1fr_6rem]">
            <span className="font-display font-bold text-muted">{c.id}</span>
            <span className="font-semibold">{c.dataset}{!c.dataset_url && <span className="ml-1 text-[10px] text-clay">no link</span>}</span>
            <span className="hidden md:block">{c.target_user}</span>
            <span className="hidden md:block">{c.mission}</span>
            <span className="hidden md:block">{c.curveball}</span>
            <span className={`hidden md:block ${c.heldBy ? "font-bold text-clay" : "text-muted"}`}>{c.heldBy ?? "free"}</span>
          </button>
          <AnimatePresence initial={false}>
            {edit === c.id && (
              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.45, ease }} className="overflow-hidden">
                <ComboForm c={c} onSave={async (v) => { await act({ action: "combo", id: c.id, combo: v }, `Brief #${c.id} saved`); setEdit(null); }} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

function ComboForm({ c, onSave }: { c: Combo; onSave: (v: Omit<Combo, "id" | "heldBy">) => void }) {
  const [v, setV] = useState({ ...c, dataset_url: c.dataset_url ?? "" });
  const f = (k: keyof typeof v, label: string, area = false) => (
    <label className="block text-xs">
      <span className="font-semibold text-muted">{label}</span>
      {area ? (
        <textarea rows={2} value={String(v[k] ?? "")} onChange={(e) => setV({ ...v, [k]: e.target.value })} className="field mt-1 resize-none py-2 text-sm" />
      ) : (
        <input value={String(v[k] ?? "")} onChange={(e) => setV({ ...v, [k]: e.target.value })} className="field mt-1 py-2 text-sm" />
      )}
    </label>
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const { id: _id, heldBy: _h, ...rest } = v;
        void _id;
        void _h;
        onSave({ ...rest, dataset_url: rest.dataset_url.trim() || null });
      }}
      className="grid gap-3 bg-blush/40 p-4 md:grid-cols-2"
    >
      {f("dataset", "Dataset")}
      {f("dataset_url", "Dataset download link")}
      {f("dataset_desc", "Dataset description", true)}
      {f("target_user", "Target user")}
      {f("user_desc", "User description", true)}
      {f("mission", "Format")}
      {f("mission_desc", "Format description", true)}
      {f("curveball", "Snowball twist")}
      {f("curveball_desc", "Twist description", true)}
      <div className="flex items-end">
        <button className="rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-cream">Save brief</button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------- add team */

function AddTeam({ act }: { act: (b: Record<string, unknown>, ok?: string) => Promise<Record<string, unknown> | null> }) {
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [members, setMembers] = useState("");
  const [made, setMade] = useState<{ id: string; password: string } | null>(null);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await act({ action: "addTeam", id, name, members: members.split(",").map((m) => m.trim()).filter(Boolean) }, "Team added");
          if (r) {
            setMade(r as { id: string; password: string });
            setId("");
            setName("");
            setMembers("");
          }
        }}
        className="card space-y-3 p-6"
      >
        <h3 className="font-display text-lg font-bold">Add a team</h3>
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="Team ID, e.g. BB-26" className="field text-sm" required />
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Team name" className="field text-sm" required />
        <input value={members} onChange={(e) => setMembers(e.target.value)} placeholder="Members, comma separated (max 3)" className="field text-sm" />
        <button className="inline-flex items-center gap-1.5 rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-white">
          <Plus className="size-4" /> Create team
        </button>
      </form>
      {made && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease }} className="rounded-[1.25rem] bg-forest p-6 text-cream">
          <div className="text-[10px] font-bold tracking-label text-peach">SHARE WITH THE TEAM</div>
          <div className="mt-3 font-mono text-lg">Team ID: <b>{made.id}</b></div>
          <div className="font-mono text-lg">Password: <b>{made.password}</b></div>
          <p className="mt-3 text-xs text-cream/60">Shown once. Use “New password” on the team row if it gets lost.</p>
        </motion.div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- admins */

function Admins({ admins, me, act }: { admins: string[]; me: string; act: (b: Record<string, unknown>, ok?: string) => Promise<Record<string, unknown> | null> }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await act({ action: "setAdmin", username, password }, "Saved");
          if (r) {
            setUsername("");
            setPassword("");
          }
        }}
        className="card space-y-3 p-6"
      >
        <h3 className="font-display text-lg font-bold">Add an admin or change a password</h3>
        <p className="text-sm text-muted">Use an existing username to give it a new password.</p>
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" autoComplete="off" className="field text-sm" required />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (4+ characters)" autoComplete="new-password" className="field text-sm" required minLength={4} />
        <button className="inline-flex items-center gap-1.5 rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-white">
          <KeyRound className="size-4" /> Save admin
        </button>
      </form>
      <div className="card p-6">
        <h3 className="font-display text-lg font-bold">Admins</h3>
        <ul className="mt-3 divide-y divide-line">
          {admins.map((a) => (
            <li key={a} className="flex items-center justify-between py-2.5 text-sm">
              <span className="font-semibold">
                {a} {a.toLowerCase() === me.toLowerCase() && <span className="ml-1 text-xs font-normal text-muted">(you)</span>}
              </span>
              {admins.length > 1 && (
                <button onClick={() => confirm(`Remove admin ${a}?`) && act({ action: "removeAdmin", username: a }, `Removed ${a}`)} className="text-xs font-semibold text-clay hover:underline">
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- utils */

function fmtIst(iso: string | null, withDate = false) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    ...(withDate ? { day: "numeric", month: "short" } : {}),
  });
}
function toIstInput(iso: string) {
  const d = new Date(new Date(iso).getTime() + 5.5 * 3.6e6);
  return d.toISOString().slice(0, 16);
}
