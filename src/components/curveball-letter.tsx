"use client";

import { motion, useAnimate } from "motion/react";
import { useEffect, useRef } from "react";

export type LetterState = "sealed" | "ready" | "opening" | "open";

const ease = [0.65, 0, 0.35, 1] as const;

/**
 * The Snowball twist envelope.
 * sealed:  floats, wax seal on.
 * ready:   released by the organisers; glows and wiggles, click to open.
 * opening: seal pops, flap flips, the letter slides out and comes forward.
 * open:    just the letter.
 */
export function CurveballLetter({ state, name, onOpen, onOpened }: { state: LetterState; name?: string; onOpen?: () => void; onOpened?: () => void }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const played = useRef(false);

  useEffect(() => {
    if (state !== "opening" || played.current) return;
    played.current = true;
    (async () => {
      await animate(".seal", { scale: [1, 1.25, 0], opacity: [1, 1, 0] }, { duration: 0.35 });
      await animate(".flap", { rotateX: 180 }, { duration: 0.55, ease });
      animate(".flap", { zIndex: 1 }, { duration: 0 });
      await animate(".letter", { y: -130 }, { duration: 0.75, ease: [0.2, 0.8, 0.3, 1] });
      animate(".letter", { zIndex: 6 }, { duration: 0 });
      animate(".env", { y: 60, opacity: 0, rotate: 4 }, { duration: 0.6, ease });
      await animate(".letter", { y: -40, scale: 1.12, rotate: -2 }, { duration: 0.6, ease });
      onOpened?.();
    })();
  }, [state, animate, onOpened]);

  if (state === "open") return <Letter name={name} className="w-60 -rotate-2 shadow-[0_24px_50px_-20px_rgba(30,38,33,0.5)]" pop />;

  const ready = state === "ready";
  return (
    <div ref={scope} className="relative h-64 w-64 select-none" style={{ perspective: 800 }}>
      <motion.div
        className="absolute inset-x-0 bottom-0 h-44"
        animate={state === "sealed" ? { y: [0, -8, 0] } : ready ? { rotate: [0, -3, 3, -2, 0, 0] } : {}}
        transition={state === "sealed" ? { duration: 5, repeat: Infinity, ease: "easeInOut" } : { duration: 1.6, repeat: Infinity, times: [0, 0.08, 0.16, 0.24, 0.32, 1] }}
      >
        {/* back of the envelope */}
        <div className="env absolute inset-0 rounded-2xl bg-cream-2 shadow-[0_20px_40px_-18px_rgba(30,38,33,0.45)]" />
        {/* the letter, inside */}
        <div className="letter absolute inset-x-4 bottom-3 z-[2] h-36">
          <Letter name={name} className="h-full w-full" />
        </div>
        {/* front pocket */}
        <div className="env absolute inset-0 z-[3] rounded-2xl" style={{ background: "#fbf8f4", clipPath: "polygon(0 28%, 50% 64%, 100% 28%, 100% 100%, 0 100%)" }}>
          <div className="absolute inset-0" style={{ background: "linear-gradient(155deg, transparent 49.5%, rgba(239,229,217,0.9) 50%), linear-gradient(-155deg, transparent 49.5%, rgba(243,235,225,0.9) 50%)" }} />
        </div>
        {/* flap */}
        <div className="flap env absolute inset-x-0 top-0 z-[4] h-[60%] origin-top" style={{ transformStyle: "preserve-3d" }}>
          <div className="h-full w-full rounded-t-2xl bg-[#e9dccd]" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
        </div>
        {/* wax seal */}
        <button
          type="button"
          onClick={ready ? onOpen : undefined}
          disabled={!ready}
          aria-label="Open your Snowball twist"
          className={`seal absolute top-[54%] left-1/2 z-[5] grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-clay text-2xl text-white shadow-md ${ready ? "cursor-pointer animate-[pulse-ring_2.2s_ease-in-out_infinite]" : "cursor-default"}`}
        >
          ❄
        </button>
      </motion.div>
    </div>
  );
}

function Letter({ name, className = "", pop }: { name?: string; className?: string; pop?: boolean }) {
  return (
    <motion.div
      initial={pop ? { opacity: 0, y: 20, scale: 0.95 } : false}
      animate={pop ? { opacity: 1, y: 0, scale: 1 } : undefined}
      transition={{ duration: 0.6, ease }}
      className={`relative flex flex-col justify-between overflow-hidden rounded-xl bg-paper p-4 ${className}`}
      style={{ backgroundImage: "repeating-linear-gradient(transparent 0 22px, rgba(196,100,59,0.12) 22px 23px)" }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-bold tracking-label text-clay">YOUR SNOWBALL TWIST</span>
        <span className="text-sm text-clay">❄</span>
      </div>
      <div className="font-display text-xl leading-tight font-extrabold text-ink">{name ?? ""}</div>
      {/* fold line */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-ink/10" />
    </motion.div>
  );
}
