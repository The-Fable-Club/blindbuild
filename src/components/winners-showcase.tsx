"use client";

import { motion } from "motion/react";
import { ArrowUpRight, Award, FolderGit2, Sparkles, Trophy } from "lucide-react";
import { RESULTS, type ResultMember } from "@/lib/event";

const ease = [0.65, 0, 0.35, 1] as const;

function MemberChip({ member, tone }: { member: ResultMember; tone: "warm" | "dark" }) {
  return (
    <a
      href={`https://github.com/${member.github}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors duration-300 ${
        tone === "warm"
          ? "bg-white/15 text-white hover:bg-white/25"
          : "border border-cream/15 bg-cream/5 text-cream/90 hover:border-peach/50 hover:text-peach"
      }`}
    >
      {member.name && <span className="font-semibold">{member.name}</span>}
      <span className={member.name ? "opacity-80" : "font-semibold"}>@{member.github}</span>
      <ArrowUpRight className="size-3 opacity-75" />
    </a>
  );
}

/** Top-of-page showcase declaring the Blind Build winner, runner-up, and special mentions. */
export function WinnersShowcase() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.28, ease }}
      className="w-full space-y-3"
    >
      {RESULTS.winners.map((entry) => {
        const isWinner = entry.rank === "Winner";
        const Icon = isWinner ? Trophy : Award;
        return (
          <div
            key={entry.team}
            className={`rounded-[1.5rem] p-5 shadow-2xl transition-transform duration-500 ${
              isWinner
                ? "border-b-[6px] border-clay-2 bg-clay text-white"
                : "border border-cream/15 bg-forest-2/90 text-cream backdrop-blur-sm"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-label uppercase ${
                  isWinner ? "text-white/90" : "text-peach"
                }`}
              >
                <Icon className="size-3.5" /> {entry.rank}
              </span>
              <a
                href={entry.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-300 ${
                  isWinner
                    ? "bg-ink/20 text-white hover:bg-ink/35"
                    : "border border-peach/30 bg-peach/10 text-peach hover:bg-peach/20"
                }`}
              >
                <FolderGit2 className="size-3.5" />
                {entry.project}
                <ArrowUpRight className="size-3.5" />
              </a>
            </div>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">{entry.team}</h2>
              <span className={`text-sm font-medium ${isWinner ? "text-white/80" : "text-cream/65"}`}>
                built {entry.project}
              </span>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2">
              {entry.members.map((m) => (
                <MemberChip key={m.github} member={m} tone={isWinner ? "warm" : "dark"} />
              ))}
            </div>
          </div>
        );
      })}

      <div className="rounded-[1.5rem] border border-cream/15 bg-cream/5 px-5 py-4 text-cream backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-label text-peach uppercase">
            <Sparkles className="size-3.5" /> Special mention
          </span>
          <div className="flex flex-wrap gap-2">
            {RESULTS.specialMentions.map((m) => (
              <MemberChip key={m.github} member={m} tone="dark" />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
