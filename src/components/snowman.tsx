"use client";

import { motion } from "motion/react";

export type SnowmanMood = "idle" | "peek" | "no" | "yes";

const C = { snow: "#fbf8f4", edge: "#d9cbbb", ink: "#1e2621", clay: "#c4643b", clay2: "#a9512c", forest: "#2c3a31", stick: "#6b4a33" };

/**
 * Login doorman. "peek": eyes shut while a password is typed. "no": shakes its
 * head and the hat hops. "yes": waves. Change `bump` to replay a reaction.
 */
export function Snowman({ mood, bump = 0, className = "" }: { mood: SnowmanMood; bump?: number; className?: string }) {
  const origin = (x: number, y: number) => ({ transformBox: "view-box" as const, transformOrigin: `${x}px ${y}px` });
  return (
    <motion.svg viewBox="0 0 140 220" className={className} aria-hidden animate={{ y: [0, -3, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
      <ellipse cx="70" cy="212" rx="48" ry="6" fill={C.ink} opacity=".12" />
      {/* left arm, still */}
      <path d="M40 112 L8 88 M18 96 L10 104 M22 99 L16 84" stroke={C.stick} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* right arm, waves */}
      <motion.path
        key={`arm-${bump}`}
        d="M100 112 L132 88 M122 96 L130 104 M118 99 L124 84"
        stroke={C.stick}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        style={origin(100, 112)}
        animate={mood === "yes" ? { rotate: [0, -35, 5, -35, 5, -20] } : { rotate: 0 }}
        transition={{ duration: 1.1, ease: "easeInOut" }}
      />
      <circle cx="70" cy="168" r="44" fill={C.snow} stroke={C.edge} strokeWidth="2" />
      <circle cx="70" cy="110" r="32" fill={C.snow} stroke={C.edge} strokeWidth="2" />
      <circle cx="70" cy="100" r="3.2" fill={C.ink} />
      <circle cx="70" cy="114" r="3.2" fill={C.ink} />
      <circle cx="70" cy="160" r="3.2" fill={C.ink} />
      {/* head, hat and scarf move together when it shakes its head */}
      <motion.g
        key={`head-${bump}`}
        style={origin(70, 86)}
        animate={mood === "no" ? { rotate: [0, -14, 12, -10, 7, 0] } : { rotate: 0 }}
        transition={{ duration: 0.75, ease: "easeInOut" }}
      >
        <circle cx="70" cy="58" r="26" fill={C.snow} stroke={C.edge} strokeWidth="2" />
        {mood === "peek" ? (
          <path d="M57 54 q5 4 10 0 M73 54 q5 4 10 0" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        ) : (
          <>
            <circle cx="62" cy="53" r="3" fill={C.ink} />
            <circle cx="78" cy="53" r="3" fill={C.ink} />
          </>
        )}
        <path d="M70 60 L92 64 L70 66 Z" fill={C.clay} />
        <path d={mood === "no" ? "M61 74 q9 -5 18 0" : "M61 71 q9 7 18 0"} stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <rect x="44" y="80" width="52" height="11" rx="5.5" fill={C.clay} />
        <path d="M80 86 l6 22 l9 -3 l-6 -20 z" fill={C.clay2} />
        <motion.g
          key={`hat-${bump}`}
          style={origin(70, 36)}
          animate={mood === "no" ? { y: [0, -16, 0, -5, 0], rotate: [0, -10, 4, 0, 0] } : { y: 0, rotate: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <rect x="46" y="30" width="48" height="8" rx="3" fill={C.forest} />
          <rect x="54" y="2" width="32" height="30" rx="4" fill={C.forest} />
          <rect x="54" y="22" width="32" height="6" fill={C.clay} />
        </motion.g>
      </motion.g>
    </motion.svg>
  );
}
