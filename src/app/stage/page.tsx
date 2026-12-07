"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Snow } from "@/components/snow";
import { SlotMachine } from "@/components/slot-machine";
import { BRIEF_REELS } from "@/components/reels";
import { Loading } from "@/components/loading";
import { useNow, usePoll } from "@/lib/client";
import type { Brief } from "@/lib/game-types";

const ease = [0.65, 0, 0.35, 1] as const;

type StageTeam = { id: string; name: string; tries: number; locked: boolean; spunAt: string | null; brief: Brief | null; curveball: string | null };
type StageData = { state: { drawOpen: boolean; drawClosed: boolean }; teams: StageTeam[] };

/** Projector view: the latest spin lands big, every team's brief fills the grid. */
export default function Stage() {
  const { data } = usePoll<StageData>("/api/stage", 3000, "/login");
  const seen = useRef<Map<string, string | null> | null>(null);
  const [spot, setSpot] = useState<{ team: StageTeam; id: number } | null>(null);
  const now = useNow(1000);

  useEffect(() => {
    if (!data) return;
    const prev = seen.current;
    const next = new Map(data.teams.map((t) => [t.id, t.spunAt]));
    // First load: show the latest spin so far. After that: any spin that is new since the last poll.
    const fresh = data.teams
      .filter((t) => t.brief && t.spunAt && (!prev || prev.get(t.id) !== t.spunAt))
      .sort((a, b) => +new Date(b.spunAt!) - +new Date(a.spunAt!));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacts to new poll data
    if (fresh[0]) setSpot((s) => ({ team: fresh[0], id: (s?.id ?? 0) + 1 }));
    seen.current = next;
  }, [data]);

  if (!data) return <Loading />;
  const spun = data.teams.filter((t) => t.brief).length;

  return (
    <main className="relative min-h-dvh overflow-hidden bg-forest-2 text-cream">
      <Snow dark density={1.2} />
      <div className="relative z-10 mx-auto max-w-[1600px] px-8 py-8">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-sm tracking-label text-peach">THE FABLE CLUB PRESENTS</div>
            <h1 className="font-display text-7xl font-extrabold tracking-tight">
              BLIND BUILD<span className="text-clay">.</span>
            </h1>
          </div>
          <div className="text-right">
            <div className="font-display text-6xl font-bold tabular-nums">
              {new Date(now).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" })}
            </div>
            <div className="mt-1 text-sm tracking-label text-cream/70">
              {data.state.drawOpen ? "SPINNING IS OPEN" : data.state.drawClosed ? "THE DRAW IS CLOSED" : "SPINNING OPENS SOON"} · {spun}/{data.teams.length} SPUN
            </div>
          </div>
        </div>

        <div className="mt-8 grid min-h-[260px] items-center gap-10 rounded-[2rem] bg-forest/80 p-8 lg:grid-cols-[auto_1fr]">
          <SlotMachine reels={BRIEF_REELS} values={spot ? [spot.team.brief!.dataset.name, spot.team.brief!.user.name, spot.team.brief!.mission.name] : null} spinId={spot?.id ?? 0} hideLever />
          <AnimatePresence mode="wait">
            <motion.div key={spot?.id ?? 0} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.7, ease }}>
              {spot ? (
                <>
                  <div className="text-sm tracking-label text-peach">{spot.team.tries === 2 ? "RESPIN · FINAL" : "JUST SPUN"}</div>
                  <div className="font-display text-5xl font-extrabold">{spot.team.name}</div>
                  <div className="mt-1 text-xl text-cream/60">{spot.team.id}</div>
                </>
              ) : (
                <div className="font-display text-4xl font-bold text-cream/70">Waiting for the first spin…</div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {data.teams.map((t) => (
            <motion.div layout key={t.id} transition={{ duration: 0.6, ease }} className={`rounded-2xl p-4 ${t.brief ? "bg-cream text-ink" : "border border-cream/15 bg-cream/5"}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-label text-clay">{t.id}</span>
                {t.brief && <span className="text-[10px] font-bold text-muted">{t.locked ? "LOCKED" : `TRY ${t.tries}/2`}</span>}
              </div>
              <div className="truncate font-display text-lg font-bold">{t.name}</div>
              <div className="mt-2 space-y-1 overflow-hidden text-sm">
                {t.brief ? (
                  [t.brief.dataset.name, t.brief.user.name, t.brief.mission.name].map((v, i) => (
                    <motion.div
                      key={`${t.spunAt}-${i}`}
                      initial={{ y: "-120%", opacity: 0, filter: "blur(4px)" }}
                      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                      transition={{ duration: 0.8, delay: 0.3 + i * 0.25, ease }}
                      className={`truncate ${i === 2 ? "font-semibold text-clay" : ""}`}
                    >
                      {v}
                    </motion.div>
                  ))
                ) : (
                  <div className="text-cream/40">waiting…</div>
                )}
                {t.curveball && <div className="truncate pt-1 text-xs font-semibold text-pine">⚡ {t.curveball}</div>}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </main>
  );
}
