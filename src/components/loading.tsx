"use client";

import { motion } from "motion/react";

export function Loading() {
  return (
    <main className="grid min-h-dvh place-items-center">
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 3, ease: "linear" }} className="text-4xl text-clay">
        ❄
      </motion.div>
    </main>
  );
}
