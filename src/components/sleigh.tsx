"use client";

import { useImperativeHandle, useRef, type Ref } from "react";

/** Two-layer sleigh silhouette: a dark front shape over a warm offset shadow. */
export function SleighSilhouette({ className = "", front = "#121814", back = "#e2b46b" }: { className?: string; front?: string; back?: string }) {
  const shape = (
    <>
      {[40, 100].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <ellipse cx="0" cy="0" rx="19" ry="7.5" />
          <path d="M12 -3 L24 -15 L30 -13 L19 2 Z" />
          <ellipse cx="30" cy="-15" rx="8" ry="4.5" />
          <path d="M-12 3 L-30 12 M-7 4 L-24 16 M10 4 L26 12 M14 2 L32 6" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M27 -18 L22 -30 M24 -25 L18 -27 M31 -19 L34 -31" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      ))}
      <path d="M-6 -1 L22 -4 M-6 -1 L84 -4" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <path d="M-72 6 L-14 6 C-4 6 -2 -16 -14 -18 L-20 -18 L-24 -4 L-58 -4 L-64 -18 L-72 -18 Z" />
      <circle cx="-48" cy="-16" r="11" />
      <path d="M-80 18 L-12 18 C-2 18 0 10 -6 8" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </>
  );
  return (
    <svg viewBox="-90 -40 230 66" className={className} aria-hidden>
      <g fill="currentColor" style={{ color: back }} opacity="0.85" transform="translate(4 3)">
        {shape}
      </g>
      <g fill="currentColor" style={{ color: front }}>
        {shape}
      </g>
    </svg>
  );
}

function Present({ body, ribbon }: { body: string; ribbon: string }) {
  return (
    <svg viewBox="0 0 40 40" className="size-full" aria-hidden>
      <rect x="6" y="14" width="28" height="22" rx="3" fill={body} />
      <rect x="4" y="10" width="32" height="7" rx="3" fill={body} />
      <rect x="17" y="10" width="6" height="26" fill={ribbon} />
      <path d="M20 10 C 12 2, 8 8, 18 10 M20 10 C 28 2, 32 8, 22 10" stroke={ribbon} strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const PRESENTS = [
  ["#c4643b", "#e2b46b"],
  ["#e2b46b", "#a9512c"],
  ["#f6dccb", "#c4643b"],
] as const;

export type SleighHandle = {
  /** Fly from the left, orbit the moon, drop a present on each reel. Returns when each present lands, in ms from now. */
  fly: (moon: DOMRect, reels: DOMRect[]) => number[];
  cancel: () => void;
};

type P = [number, number];
const quad = (a: P, c: P, b: P, n = 50): P[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  });

const DURATION = 3200; // the whole flight, ms
const FALL = 450; // present drop, ms

/** Fixed layer over the page. Nothing renders until fly() is called. */
export function SleighLayer({ ref }: { ref?: Ref<SleighHandle> }) {
  const sleigh = useRef<HTMLDivElement>(null);
  const flip = useRef<HTMLDivElement>(null);
  const sparks = useRef<(HTMLSpanElement | null)[]>([]);
  const presents = useRef<(HTMLDivElement | null)[]>([]);
  const running = useRef<Animation[]>([]);

  useImperativeHandle(ref, () => ({
    cancel() {
      running.current.forEach((a) => a.cancel());
      running.current = [];
    },
    fly(moon, reels) {
      running.current.forEach((a) => a.cancel());
      const W = window.innerWidth;
      const mx = moon.left + moon.width / 2, my = moon.top + moon.height / 2;
      const R = Math.max(moon.width / 2 + 60, Math.min(130, W * 0.18));
      const top = Math.min(...reels.map((r) => r.top));
      const left = Math.min(...reels.map((r) => r.left)), right = Math.max(...reels.map((r) => r.right));
      const flyY = Math.max(40, top - 70);

      // Left edge -> around the moon (clockwise) -> back over the reels -> off the left edge.
      const approach = quad([-260, my + 80], [W * 0.35, my - 60], [mx - R, my]);
      const orbit: P[] = Array.from({ length: 91 }, (_, i) => {
        const a = ((180 + (290 * i) / 90) * Math.PI) / 180;
        return [mx + R * Math.cos(a), my + R * Math.sin(a)];
      });
      const end = orbit[orbit.length - 1];
      const back = quad(end, [Math.max(right + 120, (end[0] + right) / 2), (end[1] + flyY) / 2 + 20], [right + 30, flyY]);
      const exit = quad([right + 30, flyY], [(left + right) / 2, flyY - 10], [-320, flyY - 20]);
      const pts = [...approach, ...orbit.slice(1), ...back.slice(1), ...exit.slice(1)];
      const dist = [0];
      for (let i = 1; i < pts.length; i++) dist.push(dist[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const total = dist[dist.length - 1];
      const at = (i: number) => (dist[i] / total) * DURATION;

      // Face right on the way out, left on the way back: flip at the right-most point of the orbit.
      const rightmost = pts.reduce((best, p, i) => (p[0] > pts[best][0] ? i : best), 0);
      const flipAt = dist[rightmost] / total;
      const returnFrom = approach.length + orbit.length - 2;

      const path = `path("M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")}")`;
      const anims: Animation[] = [];
      const s = sleigh.current!;
      s.style.offsetPath = path;
      anims.push(s.animate([{ offsetDistance: "0%", opacity: 1 }, { offsetDistance: "97%", opacity: 1, offset: 0.97 }, { offsetDistance: "100%", opacity: 0 }], { duration: DURATION, easing: "linear", fill: "both" }));
      anims.push(
        flip.current!.animate(
          [
            { transform: "scaleX(1)", offset: 0 },
            { transform: "scaleX(1)", offset: Math.max(0, flipAt - 0.01) },
            { transform: "scaleX(-1)", offset: Math.min(1, flipAt + 0.01) },
            { transform: "scaleX(-1)", offset: 1 },
          ],
          { duration: DURATION, easing: "linear", fill: "both" },
        ),
      );
      sparks.current.forEach((sp, k) => {
        if (!sp) return;
        sp.style.offsetPath = path;
        anims.push(sp.animate([{ offsetDistance: "0%", opacity: 0.9 }, { offsetDistance: "100%", opacity: 0 }], { duration: DURATION, delay: 50 * (k + 1), easing: "linear", fill: "both" }));
      });

      const lands = reels.map((r, i) => {
        const cx = r.left + r.width / 2;
        let k = returnFrom;
        while (k < pts.length - 1 && pts[k][0] > cx) k++;
        const pass = at(k);
        const el = presents.current[i]!;
        const startY = pts[k][1] + 10;
        el.style.left = `${cx - 18}px`;
        el.style.top = `${startY}px`;
        const fall = r.top + r.height / 2 - 18 - startY;
        anims.push(el.animate([{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: `translateY(${fall}px)` }], { duration: FALL, delay: pass, easing: "cubic-bezier(.55,0,.9,.5)", fill: "both" }));
        anims.push(el.firstElementChild!.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.9)", opacity: 0 }], { duration: 350, delay: pass + FALL, easing: "ease-out", fill: "both" }));
        return pass + FALL;
      });
      running.current = anims;
      return lands;
    },
  }));

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {[7, 6, 5, 4, 3].map((size, k) => (
        <span
          key={k}
          ref={(el) => {
            sparks.current[k] = el;
          }}
          className="absolute top-0 left-0 rounded-full bg-gold opacity-0"
          style={{ width: size, height: size, offsetRotate: "0deg" }}
        />
      ))}
      <div ref={sleigh} className="absolute top-0 left-0 opacity-0" style={{ offsetRotate: "0deg", offsetAnchor: "50% 50%" }}>
        <div ref={flip}>
          <SleighSilhouette className="w-56 md:w-72" />
        </div>
      </div>
      {PRESENTS.map(([body, ribbon], i) => (
        <div
          key={i}
          ref={(el) => {
            presents.current[i] = el;
          }}
          className="absolute size-9 opacity-0"
        >
          <div className="size-full">
            <Present body={body} ribbon={ribbon} />
          </div>
        </div>
      ))}
    </div>
  );
}
