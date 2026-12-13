"use client";

import { motion } from "motion/react";
import { AppWindow, Database, Download, UserRound } from "lucide-react";
import type { Brief } from "@/lib/game-types";
import { SnowCap } from "./brand";

const ease = [0.65, 0, 0.35, 1] as const;

export function BriefCards({ brief, dim = false }: { brief: Brief; dim?: boolean }) {
  const cards = [
    { k: "DATASET", icon: Database, title: brief.dataset.name, desc: brief.dataset.desc, url: brief.dataset.url, dark: true },
    { k: "TARGET USER", icon: UserRound, title: brief.user.name, desc: brief.user.desc },
    { k: "FORMAT", icon: AppWindow, title: brief.mission.name, desc: brief.mission.desc },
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
          <CardArt k={c.k} />
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-bold tracking-label ${c.dark ? "text-peach" : "text-clay"}`}>{c.k}</span>
            <c.icon className={`size-5 stroke-[1.6] ${c.dark ? "text-peach" : "text-clay"}`} />
          </div>
          <h3 className="mt-3 font-display text-xl leading-tight font-bold md:text-2xl">{c.title}</h3>
          <p className={`mt-2 text-sm leading-relaxed ${c.dark ? "text-cream/75" : "text-muted"}`}>{c.desc}</p>
          {c.k === "DATASET" && (
            <div className="mt-auto pt-5">
              {c.url ? (
                <a href={c.url} download target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-clay px-4 py-2 text-sm font-semibold text-white transition-colors duration-500 hover:bg-clay-2">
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

/** One Christmas piece per card, each different: snow on the dataset, holly on the user, a present on the format. */
function CardArt({ k }: { k: string }) {
  if (k === "DATASET") return <SnowCap className="pointer-events-none absolute -top-4 -left-2 w-32" />;
  if (k === "TARGET USER")
    return (
      <svg viewBox="-40 -24 80 48" className="pointer-events-none absolute -right-4 -bottom-4 w-28" aria-hidden>
        <path d="M0 0 C-6 -10 -20 -13 -30 -6 L-26 -1 L-33 3 C-20 12 -6 10 0 0 Z" fill="#5b6b5c" transform="rotate(-12)" />
        <path d="M0 0 C6 -10 20 -13 30 -6 L26 -1 L33 3 C20 12 6 10 0 0 Z" fill="#2c3a31" transform="rotate(18)" />
        {[
          [-3, -4],
          [6, -2],
          [1, 6],
        ].map(([x, y], i) => (
          <motion.circle key={i} cx={x} cy={y} r="5.5" fill={i === 1 ? "#a9512c" : "#c4643b"} animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 2.4, delay: i * 0.3, repeat: Infinity }} style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }} />
        ))}
        <circle cx="-5" cy="-6" r="1.6" fill="#fff" opacity=".6" />
      </svg>
    );
  return (
    <svg viewBox="0 0 48 48" className="pointer-events-none absolute right-5 -bottom-2 w-16" aria-hidden>
      <rect x="8" y="22" width="32" height="24" rx="3" fill="#c4643b" />
      <rect x="21" y="22" width="6" height="24" fill="#e2b46b" />
      <motion.g animate={{ y: [0, 0, -7, 0, -3, 0] }} transition={{ duration: 3.2, times: [0, 0.7, 0.78, 0.86, 0.92, 1], repeat: Infinity }}>
        <rect x="6" y="15" width="36" height="9" rx="3" fill="#a9512c" />
        <rect x="21" y="15" width="6" height="9" fill="#e2b46b" />
        <path d="M24 15 C 15 5, 10 12, 22 15 M24 15 C 33 5, 38 12, 26 15" stroke="#e2b46b" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      </motion.g>
    </svg>
  );
}
