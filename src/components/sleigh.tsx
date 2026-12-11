"use client";

import { useImperativeHandle, useRef, type Ref } from "react";

/**
 * Sleigh silhouette, deliberately simple: one flat shape drawn twice, a grey
 * shadow layer offset behind a near-black front layer. Faces right.
 */
export function SleighSilhouette({ className = "", front = "#0d1210", back = "#7b827d" }: { className?: string; front?: string; back?: string }) {
  const shape = (
    <>
      {/* two reindeer: body, neck + head, two legs each, one antler */}
      {[52, 104].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M-16 -2 C-16 -8 12 -9 15 -3 L24 -14 L30 -12 L18 3 C10 6 -12 6 -16 -2 Z" />
          <path d="M-12 2 L-24 12 M10 3 L22 11" stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M25 -13 L21 -24 M23 -20 L17 -22" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </g>
      ))}
      <path d="M-4 -2 L88 -4" stroke="currentColor" strokeWidth="1.5" fill="none" />
      {/* sleigh with a sack */}
      <path d="M-62 6 L-10 6 C0 6 2 -14 -10 -16 L-16 -16 L-20 -4 L-50 -4 L-56 -16 L-62 -16 Z" />
      <circle cx="-40" cy="-16" r="10" />
      <path d="M-70 16 L-8 16 C2 16 4 9 -2 7" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </>
  );
  return (
    <svg viewBox="-76 -30 210 52" className={className} aria-hidden>
      <g fill="currentColor" style={{ color: back }} transform="translate(5 4)">
        {shape}
      </g>
      <g fill="currentColor" style={{ color: front }}>
        {shape}
      </g>
    </svg>
  );
}

function Present() {
  return (
    <svg viewBox="0 0 40 40" className="size-full" aria-hidden>
      <rect x="6" y="14" width="28" height="22" rx="3" fill="#c4643b" />
      <rect x="4" y="10" width="32" height="7" rx="3" fill="#c4643b" />
      <rect x="17" y="10" width="6" height="26" fill="#e2b46b" />
      <path d="M20 10 C 12 2, 8 8, 18 10 M20 10 C 28 2, 32 8, 22 10" stroke="#e2b46b" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export type SleighHandle = {
  /**
   * Out: big on the left, shrinking into the distance until it slips behind
   * the moon. Back: in from the right above the machine, dropping one present
   * into it. Returns when the present lands, in ms from now.
   */
  fly: (moon: DOMRect, machine: DOMRect) => { lands: number; total: number };
  cancel: () => void;
};

type P = [number, number];
const curve = (a: P, c: P, b: P, n = 40) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]] as P;
  });
const pathOf = (pts: P[]) => `path("M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")}")`;

const OUT = 1700; // left -> behind the moon
const GAP = 450; // hidden behind the moon / off the right edge
const BACK = 1500; // right edge -> off the left edge
const FALL = 500; // present drop

/**
 * Fixed layers over the page. The sleigh sits under the moon (z 45 < 50) so it
 * can vanish behind it; the present sits above the machine.
 */
export function SleighLayer({ ref }: { ref?: Ref<SleighHandle> }) {
  const out = useRef<HTMLDivElement>(null);
  const outScale = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const present = useRef<HTMLDivElement>(null);
  const running = useRef<Animation[]>([]);

  useImperativeHandle(ref, () => ({
    cancel() {
      running.current.forEach((a) => a.cancel());
      running.current = [];
    },
    fly(moon, machine) {
      running.current.forEach((a) => a.cancel());
      const W = window.innerWidth, H = window.innerHeight;
      const mx = moon.left + moon.width / 2, my = moon.top + moon.height / 2;
      const cx = machine.left + machine.width / 2;
      const flyY = Math.max(50, machine.top - 70);
      const anims: Animation[] = [];
      const opts = (duration: number, delay = 0, easing = "linear"): KeyframeAnimationOptions => ({ duration, delay, easing, fill: "both" });

      // Out: from low on the left, arcing up into the moon's centre.
      const o = out.current!;
      o.style.offsetPath = pathOf(curve([-160, H * 0.62], [W * 0.45, H * 0.15], [mx, my]));
      // Fades out as it reaches the moon, so nothing is left sitting on it afterwards.
      anims.push(
        o.animate(
          [
            { offsetDistance: "0%", opacity: 1 },
            { offsetDistance: "88%", opacity: 1, offset: 0.88 },
            { offsetDistance: "100%", opacity: 0 },
          ],
          opts(OUT, 0, "cubic-bezier(.3,0,.6,1)"),
        ),
      );
      anims.push(outScale.current!.animate([{ transform: "scale(1.7)" }, { transform: "scale(0.42)" }], opts(OUT, 0, "cubic-bezier(.3,0,.6,1)")));

      // Back: from off the right edge, over the machine, off the left edge.
      const startX = W + 160, endX = -260;
      const b = back.current!;
      b.style.offsetPath = pathOf(curve([startX, flyY - 30], [cx + (startX - cx) * 0.4, flyY + 10], [endX, flyY - 20]));
      const t0 = OUT + GAP;
      anims.push(b.animate([{ offsetDistance: "0%", opacity: 1 }, { offsetDistance: "100%", opacity: 1 }], opts(BACK, t0)));

      // One present, released as the sleigh passes over the middle of the machine.
      const pass = t0 + BACK * ((startX - cx) / (startX - endX));
      const p = present.current!;
      p.style.left = `${cx - 20}px`;
      p.style.top = `${flyY + 8}px`;
      const drop = machine.top + machine.height * 0.45 - (flyY + 8) - 20;
      anims.push(p.animate([{ opacity: 0, transform: "translateY(0) rotate(-10deg)" }, { opacity: 1, offset: 0.15 }, { opacity: 1, transform: `translateY(${drop}px) rotate(8deg)` }], opts(FALL, pass, "cubic-bezier(.55,0,.9,.5)")));
      anims.push(p.firstElementChild!.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(2.2)", opacity: 0 }], opts(380, pass + FALL, "ease-out")));

      running.current = anims;
      return { lands: pass + FALL, total: t0 + BACK };
    },
  }));

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[45] overflow-hidden">
        <div ref={out} className="absolute top-0 left-0 opacity-0" style={{ offsetRotate: "0deg", offsetAnchor: "50% 50%" }}>
          <div ref={outScale}>
            <SleighSilhouette className="w-40" />
          </div>
        </div>
        <div ref={back} className="absolute top-0 left-0 opacity-0" style={{ offsetRotate: "0deg", offsetAnchor: "50% 50%" }}>
          <div style={{ transform: "scaleX(-1)" }}>
            <SleighSilhouette className="w-32 md:w-40" />
          </div>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
        <div ref={present} className="absolute size-10 opacity-0">
          <div className="size-full">
            <Present />
          </div>
        </div>
      </div>
    </>
  );
}
