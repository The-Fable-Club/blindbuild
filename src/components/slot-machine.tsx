"use client";

import { animate, motion, useAnimate, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { decoyStrip, DECOYS } from "@/lib/decoys";
import { SnowCap } from "./brand";

export type ReelSpec = { kind: keyof typeof DECOYS; label: string; icon: ReactNode };

type Props = {
  reels: ReelSpec[];
  /** Final values to land on, one per reel. Change spinId to start a spin. */
  values: (string | null)[] | null;
  spinId: number;
  onPull?: () => void;
  onSpinEnd?: () => void;
  leverDisabled?: boolean;
  /** Smaller machine (curveball). */
  compact?: boolean;
  /** Mark the whole machine as frozen (e.g. waiting for organisers). */
  frozen?: boolean;
  hideLever?: boolean;
  /** Lighter body for dark pages. */
  night?: boolean;
  /** Per-reel spin length in seconds (e.g. to land when a present hits). */
  landAt?: number[];
  className?: string;
};

export function SlotMachine({ reels, values, spinId, onPull, onSpinEnd, leverDisabled, compact, frozen, hideLever, night, landAt, className = "" }: Props) {
  const done = useRef(0);
  const [flash, setFlash] = useState(0);

  const reelDone = () => {
    done.current += 1;
    if (done.current === reels.length) {
      done.current = 0;
      setFlash((f) => f + 1);
      onSpinEnd?.();
    }
  };

  return (
    <div className={`relative flex shrink-0 items-center select-none ${className}`}>
      <div className={`relative rounded-[2rem] border-b-[10px] shadow-[0_30px_60px_-25px_rgba(30,38,33,0.55)] ${night ? "border-[#46554a] bg-pine" : "border-forest-2 bg-forest"} ${compact ? "p-2.5" : "p-3 md:p-4"}`}>
        {/* Landing glow: its own element, so the reels never remount (a remount restarts the spin). */}
        {flash > 0 && (
          <motion.div
            key={flash}
            aria-hidden
            className="pointer-events-none absolute -inset-[10px] rounded-[2.4rem]"
            initial={{ boxShadow: "0 0 0 0 rgba(196,100,59,0.55)" }}
            animate={{ boxShadow: "0 0 0 22px rgba(196,100,59,0)" }}
            transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
          />
        )}
        <SnowCap className={`absolute -top-5 -left-3 ${compact ? "w-28" : "w-40 md:w-52"} drop-shadow-sm`} />
        <div className={`grid gap-2.5 md:gap-3 ${frozen ? "opacity-80 saturate-50" : ""}`} style={{ gridTemplateColumns: `repeat(${reels.length}, auto)` }}>
          {reels.map((r, i) => (
            <Reel key={r.kind} spec={r} index={i} value={values?.[i] ?? null} spinId={spinId} onDone={reelDone} compact={compact} duration={landAt?.[i]} />
          ))}
        </div>
        {/* glass highlight */}
        <div className="pointer-events-none absolute inset-x-6 top-5 h-6 rounded-full bg-white/10 blur-md" />
      </div>
      {!hideLever && <Lever onPull={onPull} disabled={leverDisabled} compact={compact} night={night} />}
    </div>
  );
}

function Reel({ spec, index, value, spinId, onDone, compact, duration: forced }: { spec: ReelSpec; index: number; value: string | null; spinId: number; onDone: () => void; compact?: boolean; duration?: number }) {
  const [scope, animateEl] = useAnimate<HTMLDivElement>();
  const windowRef = useRef<HTMLDivElement>(null);
  const shown = useRef<string | null>(null);
  const [strip, setStrip] = useState<string[] | null>(null);
  const [run, setRun] = useState(0);

  // Build a new strip each time a spin starts.
  useEffect(() => {
    if (!spinId || value == null) return;
    const n = forced ? Math.round(12 + forced * 9) : 16 + index * 7;
    setStrip([shown.current ?? "", ...decoyStrip(spec.kind, n, value), value]);
    setRun((r) => r + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinId]);

  // Then roll it.
  useEffect(() => {
    if (!run || !strip || !scope.current || !windowRef.current) return;
    const h = windowRef.current.clientHeight;
    const dist = (strip.length - 1) * h;
    const done = () => {
      shown.current = strip[strip.length - 1];
      onDone();
    };
    if (forced) {
      // Timed (sleigh) spin: a steady blur until just before the landing time,
      // then a quick settle, so the answer only shows once the present is in.
      const settle = Math.min(0.45, forced * 0.4);
      const fast = forced - settle;
      const cruise = dist - h * 1.5;
      const el = scope.current;
      animateEl(el, { y: [0, -cruise] }, { duration: fast, ease: [0.3, 0, 1, 1] }).then(() =>
        animateEl(el, { y: [-cruise, -dist] }, { duration: settle, ease: [0.2, 1.4, 0.4, 1] }).then(done),
      );
      animateEl(el, { filter: ["blur(0px)", "blur(3px)", "blur(3px)", "blur(0px)"] }, { duration: forced, times: [0, 0.1, (fast - 0.05) / forced, 1] });
      return;
    }
    const duration = 1.5 + index * 0.55;
    // Fast start, long glide, tiny overshoot.
    animateEl(scope.current, { y: [0, -dist] }, { duration, ease: [0.12, 0.6, 0.22, 1.035] }).then(done);
    animateEl(scope.current, { filter: ["blur(0px)", "blur(2.5px)", "blur(2px)", "blur(0px)"] }, { duration, times: [0, 0.15, 0.7, 1] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const h = compact ? "h-24 md:h-28" : "h-32 md:h-40";
  return (
    <div ref={windowRef} data-reel className={`reel-face relative overflow-hidden rounded-2xl ${h} ${compact ? "w-44 md:w-56" : "w-[5.3rem] sm:w-36 md:w-44"}`}>
      {strip ? (
        <div ref={scope} className="absolute inset-x-0 top-0 will-change-transform">
          {strip.map((s, i) => (
            <ReelItem key={i} text={s} spec={spec} final={i === strip.length - 1} h={h} />
          ))}
        </div>
      ) : (
        <div className={`flex ${h} flex-col items-center justify-center gap-2 text-ink`}>
          <div className="opacity-80">{spec.icon}</div>
          <div className="font-display text-[11px] font-bold tracking-[0.18em] md:text-sm">{spec.label.toUpperCase()}</div>
        </div>
      )}
      {/* curved shading over the reel */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_10px_14px_-8px_rgba(0,0,0,0.25),inset_0_-10px_14px_-8px_rgba(0,0,0,0.22)]" />
    </div>
  );
}

function ReelItem({ text, spec, final, h }: { text: string; spec: ReelSpec; final: boolean; h: string }) {
  if (!text)
    return (
      <div className={`flex ${h} flex-col items-center justify-center gap-2`}>
        <div className="opacity-80">{spec.icon}</div>
        <div className="font-display text-[11px] font-bold tracking-[0.18em] md:text-sm">{spec.label.toUpperCase()}</div>
      </div>
    );
  return (
    <div className={`flex ${h} flex-col items-center justify-center gap-1.5 px-2 text-center`}>
      <div className="text-[9px] font-semibold tracking-label text-clay md:text-[10px]">{spec.label.toUpperCase()}</div>
      <div className={`font-display text-[13px] leading-tight font-semibold md:text-base ${final ? "text-ink" : "text-ink/60"} line-clamp-3`}>{text}</div>
    </div>
  );
}

/**
 * The lever: drag the ball down (or click it). Seen from the front, the rod
 * shrinks to the pivot and grows below it as the ball comes down.
 */
function Lever({ onPull, disabled, compact, night }: { onPull?: () => void; disabled?: boolean; compact?: boolean; night?: boolean }) {
  const travel = compact ? 110 : 150;
  const pivot = compact ? 60 : 80;
  const y = useMotionValue(0);
  const rodTop = useTransform(y, (v) => Math.min(v, pivot) + 14);
  const rodHeight = useTransform(y, (v) => Math.max(4, Math.abs(pivot - v)));
  const fired = useRef(false);

  const springBack = () => animate(y, 0, { type: "spring", stiffness: 260, damping: 14 });
  const fire = () => {
    if (fired.current || disabled) return;
    fired.current = true;
    onPull?.();
    setTimeout(() => (fired.current = false), 600);
  };

  const click = async () => {
    if (disabled) return;
    await animate(y, travel, { duration: 0.35, ease: [0.65, 0, 0.35, 1] });
    fire();
    springBack();
  };

  return (
    <div className={`relative ml-1.5 md:ml-4 ${compact ? "h-[150px] w-10" : "h-[200px] w-10 md:w-12"}`} aria-hidden={disabled}>
      {/* pivot housing */}
      <div className={`absolute left-1/2 h-8 w-5 -translate-x-1/2 rounded-md ${night ? "bg-[#46554a]" : "bg-forest-2"}`} style={{ top: pivot + 2 }} />
      <motion.div className={`absolute left-1/2 w-2.5 -translate-x-1/2 rounded-full ${night ? "bg-pine" : "bg-forest"}`} style={{ top: rodTop, height: rodHeight }} />
      <motion.button
        type="button"
        aria-label="Pull the lever"
        disabled={disabled}
        drag={disabled ? false : "y"}
        dragConstraints={{ top: 0, bottom: travel }}
        dragElastic={0.05}
        dragMomentum={false}
        style={{ y }}
        onDrag={() => {
          if (y.get() > travel * 0.72) fire();
        }}
        onDragEnd={springBack}
        onClick={click}
        whileHover={disabled ? undefined : { scale: 1.08 }}
        className={`absolute left-1/2 top-0 -ml-[18px] size-9 cursor-grab touch-none rounded-full bg-[radial-gradient(circle_at_35%_30%,#e08a5e,#c4643b_55%,#8f4120)] shadow-[0_6px_14px_-4px_rgba(143,65,32,0.7)] active:cursor-grabbing disabled:cursor-not-allowed disabled:grayscale-[0.6] md:size-10 ${disabled ? "" : "animate-[pulse-ring_2.2s_ease-in-out_infinite]"}`}
      />
      {/* little motion lines, like the flyer */}
      {!disabled && (
        <svg viewBox="0 0 30 30" className="absolute -top-5 -right-5 w-6 text-clay" aria-hidden>
          <path d="M5 22 L10 12 M14 25 L22 15 M18 8 L26 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
