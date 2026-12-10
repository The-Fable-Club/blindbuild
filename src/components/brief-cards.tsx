"use client";

import { motion } from "motion/react";
import { Compass, Database, Download, UserRound } from "lucide-react";
import type { Brief } from "@/lib/game-types";

const ease = [0.65, 0, 0.35, 1] as const;

export function BriefCards({ brief, dim = false }: { brief: Brief; dim?: boolean }) {
  const cards = [
    { k: "DATASET", icon: Database, title: brief.dataset.name, desc: brief.dataset.desc, url: brief.dataset.url, dark: true },
    { k: "TARGET USER", icon: UserRound, title: brief.user.name, desc: brief.user.desc },
    { k: "MISSION", icon: Compass, title: brief.mission.name, desc: brief.mission.desc },
  ];
  return (
    <div className={`grid gap-4 md:grid-cols-3 ${dim ? "opacity-60" : ""}`}>
      {cards.map((c, i) => (
        <motion.article
          key={c.k + c.title}
          initial={{ opacity: 0, y: 26, rotateX: -12 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.85, delay: 0.1 + i * 0.12, ease }}
          className={`relative flex flex-col rounded-[1.5rem] p-6 ${c.dark ? "bg-forest text-cream ring-1 ring-cream/15" : "card text-ink"}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold tracking-label ${c.dark ? "text-peach" : "text-clay"}`}>{c.k}</span>
            <c.icon className={`size-5 stroke-[1.6] ${c.dark ? "text-peach" : "text-clay"}`} />
          </div>
          <h3 className="mt-3 font-display text-xl leading-tight font-bold md:text-2xl">{c.title}</h3>
          <p className={`mt-2 text-sm leading-relaxed ${c.dark ? "text-cream/75" : "text-muted"}`}>{c.desc}</p>
          {c.k === "DATASET" && (
            <div className="mt-auto pt-5">
              {c.url ? (
                <a href={c.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-clay px-4 py-2 text-sm font-semibold text-white transition-colors duration-500 hover:bg-clay-2">
                  <Download className="size-4" /> Download dataset
                </a>
              ) : (
                <span className="text-xs text-cream/60">Download link coming from the organisers (USB backup at the desk).</span>
              )}
            </div>
          )}
        </motion.article>
      ))}
    </div>
  );
}
