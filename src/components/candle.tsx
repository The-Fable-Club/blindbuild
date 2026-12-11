"use client";

import { AnimatePresence, motion } from "motion/react";

/**
 * The build-clock candle. `left` is the share of build time remaining (0..1):
 * the wax burns down with it. Near the end the flame grows; at zero it goes
 * out with a wisp of smoke.
 */
export function Candle({ left, urgent, className = "" }: { left: number; urgent?: boolean; className?: string }) {
  const out = left <= 0;
  const wax = 14 + 62 * Math.max(0, Math.min(1, left)); // px of candle above the plate
  const top = 100 - wax;
  return (
    <svg viewBox="0 -22 44 134" className={className} aria-hidden overflow="visible">
      <ellipse cx="22" cy="104" rx="19" ry="5" fill="#1e2621" opacity=".35" />
      <ellipse cx="22" cy="101" rx="17" ry="4.5" fill="#e2b46b" />
      <rect x="12" y={top} width="20" height={wax + 1} rx="3" fill="#fbf8f4" />
      <rect x="12" y={top} width="6" height={wax + 1} rx="3" fill="#efe5d9" />
      {/* a drip that follows the top down */}
      <path d={`M12 ${top + 2} q0 9 3.5 9 q3.5 0 3.5 -6 q0 11 4 11 q3.5 0 3.5 -8 v-6 z`} fill="#efe5d9" />
      <line x1="22" y1={top} x2="22" y2={top - 6} stroke="#1e2621" strokeWidth="1.6" strokeLinecap="round" />
      <AnimatePresence>
        {!out && (
          <motion.g
            key="flame"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: urgent ? 1.35 : 1 }}
            exit={{ opacity: 0, scale: 0.2 }}
            transition={{ duration: 0.6 }}
            style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
          >
            <g className="animate-flicker" style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
              <path d={`M22 ${top - 5} C14 ${top - 11} 18 ${top - 22} 22 ${top - 30} C26 ${top - 22} 30 ${top - 11} 22 ${top - 5} Z`} fill="#e2b46b" />
              <path d={`M22 ${top - 6} C18 ${top - 10} 20 ${top - 16} 22 ${top - 21} C24 ${top - 16} 26 ${top - 10} 22 ${top - 6} Z`} fill={urgent ? "#a9512c" : "#c4643b"} />
            </g>
          </motion.g>
        )}
      </AnimatePresence>
      {out &&
        [0, 1, 2].map((i) => (
          <motion.circle
            key={i}
            cx="22"
            cy={top - 8}
            r="3"
            fill="#fbf8f4"
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 0.5, 0], y: -26, x: [0, i % 2 ? 4 : -4, 0] }}
            transition={{ duration: 2.6, delay: i * 0.8, repeat: Infinity, ease: "easeOut" }}
          />
        ))}
    </svg>
  );
}
