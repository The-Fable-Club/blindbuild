"use client";

import { motion } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { RULES } from "@/lib/event";

export function RulesCard({ onAccept }: { onAccept: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }} className="card mx-auto max-w-xl p-7 text-ink md:p-9">
      <div className="text-[10px] font-bold tracking-label text-clay">BEFORE YOU SPIN</div>
      <h2 className="mt-2 font-display text-2xl font-bold">The short rules</h2>
      <ol className="mt-5 space-y-3">
        {RULES.map((r, i) => (
          <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.06, duration: 0.6 }} className="flex gap-3 text-sm">
            <span className="font-display font-bold text-clay">{String(i + 1).padStart(2, "0")}</span>
            <span>{r}</span>
          </motion.li>
        ))}
      </ol>
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await onAccept().finally(() => setBusy(false));
        }}
        className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-forest py-3.5 font-semibold text-cream transition-colors duration-500 hover:bg-clay"
      >
        {busy ? <Loader2 className="size-5 animate-spin" /> : <><Check className="size-4" /> We&apos;re in</>}
      </button>
    </motion.div>
  );
}
