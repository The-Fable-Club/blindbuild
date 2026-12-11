"use client";

import { AnimatePresence, motion } from "motion/react";

export type SnowmanMood = "idle" | "peek" | "no" | "yes";

const C = { snow: "#fbf8f4", edge: "#d9cbbb", ink: "#1e2621", clay: "#c4643b", clay2: "#a9512c", forest: "#2c3a31", stick: "#6b4a33" };

/**
 * Login doorman.
 * - peek: squeezes its eyes shut, mittens up by its face, while a password is typed
 * - no:   shakes its head and body, the hat flies up and lands
 * - yes:  jumps and waves
 * Change `bump` to replay a reaction.
 */
export function Snowman({ mood, bump = 0, className = "" }: { mood: SnowmanMood; bump?: number; className?: string }) {
  const origin = (x: number, y: number) => ({ transformBox: "view-box" as const, transformOrigin: `${x}px ${y}px` });
  return (
    <motion.svg
      key={`body-${bump}`}
      viewBox="0 -40 140 260"
      className={className}
      aria-hidden
      style={origin(70, 212)}
      animate={mood === "no" ? { x: [0, -7, 7, -5, 5, 0] } : mood === "yes" ? { y: [0, -18, 0, -10, 0] } : { y: [0, -3, 0] }}
      transition={mood === "idle" || mood === "peek" ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.8, ease: "easeOut" }}
    >
      <ellipse cx="70" cy="212" rx="48" ry="6" fill={C.ink} opacity=".12" />
      {/* arms */}
      <motion.path
        key={`larm-${bump}`}
        d="M40 112 L8 88 M18 96 L10 104 M22 99 L16 84"
        stroke={C.stick}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        style={origin(40, 112)}
        animate={{ rotate: mood === "peek" ? 55 : mood === "no" ? [0, -15, 10, 0] : 0 }}
        transition={{ duration: 0.45 }}
      />
      <motion.path
        key={`rarm-${bump}`}
        d="M100 112 L132 88 M122 96 L130 104 M118 99 L124 84"
        stroke={C.stick}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        style={origin(100, 112)}
        animate={mood === "yes" ? { rotate: [0, -60, -5, -60, -5, -60, -20] } : { rotate: mood === "peek" ? -55 : 0 }}
        transition={{ duration: mood === "yes" ? 1.4 : 0.45, ease: "easeInOut" }}
      />
      <circle cx="70" cy="168" r="44" fill={C.snow} stroke={C.edge} strokeWidth="2" />
      <circle cx="70" cy="110" r="32" fill={C.snow} stroke={C.edge} strokeWidth="2" />
      <circle cx="70" cy="100" r="3.2" fill={C.ink} />
      <circle cx="70" cy="114" r="3.2" fill={C.ink} />
      <circle cx="70" cy="160" r="3.2" fill={C.ink} />
      <motion.g key={`head-${bump}`} style={origin(70, 86)} animate={mood === "no" ? { rotate: [0, -22, 20, -16, 12, -6, 0] } : { rotate: 0 }} transition={{ duration: 0.9, ease: "easeInOut" }}>
        <circle cx="70" cy="58" r="26" fill={C.snow} stroke={C.edge} strokeWidth="2" />
        {mood === "peek" ? (
          /* eyes squeezed shut */
          <path d="M56 51 q6 5 12 0 M72 51 q6 5 12 0" stroke={C.ink} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        ) : (
          /* eyes blink now and then */
          <motion.g style={origin(70, 53)} animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4, times: [0, 0.92, 0.96, 1], repeat: Infinity }}>
            <circle cx="62" cy="53" r="3" fill={C.ink} />
            <circle cx="78" cy="53" r="3" fill={C.ink} />
          </motion.g>
        )}
        {/* mittens (drawn under the nose) */}
        <AnimatePresence>
          {mood === "peek" && (
            <motion.g key="mitts" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
              {/* mittens up by the cheeks, just under the shut eyes */}
              <rect x="40" y="56" width="18" height="17" rx="8" fill={C.clay} />
              <rect x="82" y="56" width="18" height="17" rx="8" fill={C.clay} />
              <rect x="38" y="69" width="22" height="6" rx="3" fill={C.snow} />
              <rect x="80" y="69" width="22" height="6" rx="3" fill={C.snow} />
            </motion.g>
          )}
        </AnimatePresence>
        <path d="M70 60 L92 64 L70 66 Z" fill={C.clay} />
        <path d={mood === "no" ? "M61 75 q9 -6 18 0" : mood === "yes" ? "M59 69 q11 11 22 0" : "M61 71 q9 7 18 0"} stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <rect x="44" y="80" width="52" height="11" rx="5.5" fill={C.clay} />
        <path d="M80 86 l6 22 l9 -3 l-6 -20 z" fill={C.clay2} />
        <motion.g
          key={`hat-${bump}`}
          style={origin(70, 36)}
          animate={mood === "no" ? { y: [0, -38, 0, -10, 0], rotate: [0, -25, 8, -3, 0] } : mood === "yes" ? { y: [0, -14, 0], rotate: [0, 10, 0] } : { y: 0, rotate: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        >
          <rect x="46" y="30" width="48" height="8" rx="3" fill={C.forest} />
          <rect x="54" y="2" width="32" height="30" rx="4" fill={C.forest} />
          <rect x="54" y="22" width="32" height="6" fill={C.clay} />
        </motion.g>
      </motion.g>
    </motion.svg>
  );
}

/** What the snowman says. Pops in again whenever the text changes. */
export function SnowmanBubble({ text, tone = "plain", className = "" }: { text: string; tone?: "plain" | "error" | "good"; className?: string }) {
  const color = tone === "error" ? "bg-clay text-white" : tone === "good" ? "bg-forest text-cream" : "bg-paper text-ink";
  return (
    <div className={`relative ${className}`} aria-live="polite">
      <motion.div
        key={text}
        initial={{ opacity: 0, scale: 0.6, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 20 }}
        className={`relative rounded-2xl px-4 py-3 text-sm leading-snug font-semibold shadow-[0_12px_30px_-12px_rgba(30,38,33,0.45)] ${color}`}
      >
        {text}
      </motion.div>
    </div>
  );
}
