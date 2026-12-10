"use client";

import { AnimatePresence, motion } from "motion/react";

/**
 * Submission stocking. When `drop` changes, a tag flies up from the submit
 * button into the stocking, the stocking jiggles and earns its star.
 */
export function Stocking({ filled, drop, className = "" }: { filled: boolean; drop: number; className?: string }) {
  return (
    <div className={`relative ${className}`} aria-hidden>
      <AnimatePresence>
        {drop > 0 && (
          <motion.div
            key={`tag-${drop}`}
            className="absolute top-2 left-3 z-10 w-16"
            initial={{ x: -260, y: 420, rotate: -30, scale: 1.3, opacity: 0 }}
            animate={{ x: [-260, -150, -20, 4], y: [420, 120, -40, 6], rotate: [-30, -10, 15, 8], scale: [1.3, 1.2, 0.9, 0.4], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.1, times: [0, 0.35, 0.8, 1], ease: "easeOut" }}
          >
            <svg viewBox="0 0 90 44" className="w-full">
              <path d="M10 2 L84 2 L84 42 L10 42 L0 22 Z" fill="#fbf8f4" stroke="#e8ddd0" strokeWidth="2" />
              <circle cx="12" cy="22" r="3.5" fill="#efe5d9" />
              <text x="22" y="18" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="600" letterSpacing="1.2" fill="#c4643b">
                REPO
              </text>
              <text x="22" y="33" fontFamily="Poppins, sans-serif" fontSize="12" fontWeight="700" fill="#1e2621">
                sent ✓
              </text>
            </svg>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.svg
        key={`sock-${drop}`}
        viewBox="0 0 80 100"
        className="w-full"
        style={{ transformOrigin: "40% 8%" }}
        animate={drop ? { rotate: [0, 0, -10, 8, -5, 3, 0] } : undefined}
        transition={{ duration: 1.9, times: [0, 0.55, 0.65, 0.75, 0.85, 0.93, 1] }}
      >
        <path d="M18 14 L52 14 L52 62 C52 70 62 74 70 76 C82 80 82 98 68 98 L32 98 C16 98 12 86 16 74 Z" fill="#c4643b" />
        <path d="M52 70 C62 74 70 76 74 80 C80 86 77 98 68 98 L60 98 C66 90 62 78 52 74 Z" fill="#a9512c" />
        <path d="M18 34 h34 M18 50 h34" stroke="#f6dccb" strokeWidth="4" strokeDasharray="5 5" />
        <rect x="12" y="2" width="46" height="18" rx="7" fill="#fbf8f4" />
      </motion.svg>
      <AnimatePresence>
        {filled && (
          <motion.svg
            key="star"
            viewBox="-12 -12 24 24"
            className="absolute -top-3 -right-2 w-7"
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: [0, 1.35, 1], rotate: 0 }}
            transition={{ duration: 0.6, delay: drop ? 1.05 : 0 }}
          >
            <polygon points="0,-11 3,-3.5 11,-3.4 4.8,1.6 7,9.5 0,5 -7,9.5 -4.8,1.6 -11,-3.4 -3,-3.5" fill="#e2b46b" />
          </motion.svg>
        )}
      </AnimatePresence>
    </div>
  );
}
