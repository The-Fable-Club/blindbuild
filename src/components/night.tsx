import type { Ref } from "react";

/* Night scenery: stars, the moon and a lit village. Positions come from a
   seeded generator, so server and client render the same markup. */

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function Stars({ count = 60, seed = 7, className = "" }: { count?: number; seed?: number; className?: string }) {
  const r = rand(seed);
  const stars = Array.from({ length: count }, (_, i) => ({ x: r() * 100, y: r() * 100, s: 1 + r() * 2.2, d: r() * 3, gold: i % 7 === 0 }));
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {stars.map((s, i) => (
        <span
          key={i}
          className={`absolute rounded-full animate-twinkle ${s.gold ? "bg-gold" : "bg-cream"}`}
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `-${s.d}s`, opacity: s.gold ? 0.9 : 0.55 }}
        />
      ))}
    </div>
  );
}

/** The moon. The spin sequence orbits it, so callers can pass a ref. */
export function Moon({ className = "", ref }: { className?: string; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} aria-hidden className={`pointer-events-none rounded-full bg-peach shadow-[0_0_80px_10px_rgba(246,220,203,0.18)] ${className}`}>
      <span className="absolute top-[22%] left-[28%] size-[18%] rounded-full bg-cream-2/60" />
      <span className="absolute top-[58%] left-[60%] size-[12%] rounded-full bg-cream-2/60" />
      <span className="absolute top-[64%] left-[30%] size-[8%] rounded-full bg-cream-2/50" />
    </div>
  );
}

/** A row of houses with lit windows, Christmas trees in front, and snow. */
export function Village({ className = "", snow = "#fbf8f4" }: { className?: string; snow?: string }) {
  const r = rand(4);
  const W = 1440, base = 110;
  let d = `M0 ${base} `;
  const houses: { x: number; w: number; h: number }[] = [];
  for (let x = 0; x < W; ) {
    const w = [60, 80, 100, 70][Math.floor(r() * 4)];
    const h = [40, 60, 80, 50, 90][Math.floor(r() * 5)];
    d += r() > 0.5 ? `L${x} ${base - h} L${x + w / 2} ${base - h - 28} L${x + w} ${base - h} ` : `L${x} ${base - h} L${x + w} ${base - h} `;
    houses.push({ x, w, h });
    x += w;
  }
  d += `L${W} ${base} Z`;
  const trees = Array.from({ length: 11 }, (_, i) => ({ x: 40 + i * 132 + r() * 60, s: 0.8 + r() * 0.7 }));
  const windows = houses.flatMap(({ x, w, h }) =>
    Array.from({ length: 1 + Math.floor(r() * 3) }, () => ({ x: x + 8 + r() * (w - 25), y: base - h + 10 + r() * Math.max(1, h - 34), d: r() * 3 })),
  );
  return (
    <svg aria-hidden viewBox={`0 0 ${W} 150`} preserveAspectRatio="xMidYMax slice" className={`pointer-events-none block w-full ${className}`}>
      <path d={d} fill="#233029" />
      {windows.map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width="9" height="11" rx="1.5" fill="#e2b46b" className="animate-twinkle" style={{ animationDelay: `-${w.d}s` }} />
      ))}
      {/* Christmas trees in front of the houses */}
      {trees.map((t, i) => (
        <g key={`t${i}`} transform={`translate(${t.x} ${base + 6}) scale(${t.s})`}>
          <path d="M0 -60 L16 -30 H9 L21 -8 H-21 L-9 -30 H-16 Z" fill={i % 2 ? "#2c3a31" : "#3b4b40"} />
          <path d="M0 -60 L5 -50 L0 -52 L-5 -50 Z M-21 -8 H21 L15 -5 H-15 Z" fill="#fbf8f4" opacity=".8" />
          {[
            [-6, -34],
            [5, -26],
            [-10, -16],
            [9, -13],
            [0, -20],
          ].map(([x, y], j) => (
            <circle key={j} cx={x} cy={y} r="1.8" fill={j % 2 ? "#c4643b" : "#e2b46b"} className="animate-twinkle" style={{ animationDelay: `-${(i + j) * 0.37}s` }} />
          ))}
          <polygon points="0,-66 1.6,-62 5.5,-62 2.4,-59.6 3.4,-55.8 0,-58 -3.4,-55.8 -2.4,-59.6 -5.5,-62 -1.6,-62" fill="#e2b46b" />
        </g>
      ))}
      <path d={`M0 ${base + 12} Q ${W * 0.25} ${base - 10} ${W * 0.5} ${base + 8} T ${W} ${base} V150 H0 Z`} fill={snow} />
    </svg>
  );
}
