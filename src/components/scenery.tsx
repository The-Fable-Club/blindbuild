/** A Christmas tree: snowy tips, baubles that twinkle, and a star on top. */
export function Tree({ className = "", tone = "#5b6b5c" }: { className?: string; tone?: string }) {
  const baubles: [number, number, string][] = [
    [22, 38, "#c4643b"],
    [38, 44, "#e2b46b"],
    [16, 66, "#e2b46b"],
    [31, 58, "#f6dccb"],
    [45, 70, "#c4643b"],
    [26, 74, "#c4643b"],
  ];
  return (
    <svg viewBox="0 -8 60 108" className={className} aria-hidden>
      <path d="M30 0 L52 45 H40 L58 78 H2 L20 45 H8 Z" fill={tone} />
      <path d="M30 0 L38 16 L33 14 L30 18 L27 13 L22 16 Z" fill="#fff" opacity=".85" />
      <path d="M8 45 H20 L17 49 Z M40 45 H52 L43 49 Z M2 78 H58 L50 81 H10 Z" fill="#fff" opacity=".7" />
      {baubles.map(([x, y, c], i) => (
        <circle key={i} cx={x} cy={y} r="2.6" fill={c} className="animate-twinkle" style={{ animationDelay: `-${i * 0.45}s` }} />
      ))}
      <polygon points="30,-7 32,-2.5 37,-2.4 33,0.8 34.4,5.6 30,2.8 25.6,5.6 27,0.8 23,-2.4 28,-2.5" fill="#e2b46b" className="animate-twinkle" />
      <rect x="26" y="78" width="8" height="12" fill="#4a3b2f" />
    </svg>
  );
}

export function Scenery({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none relative h-40 w-full overflow-hidden ${className}`}>
      <Tree className="absolute bottom-10 left-[3%] h-28 animate-float [animation-delay:-1s]" />
      <Tree className="absolute bottom-8 left-[9%] h-16" tone="#6d7d6e" />
      <Tree className="absolute bottom-10 right-[4%] h-32 animate-float [animation-delay:-3s]" />
      <Tree className="absolute bottom-8 right-[11%] h-20" tone="#6d7d6e" />
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute bottom-0 h-24 w-full">
        <path d="M0 70 C 240 30, 420 100, 720 60 S 1200 20, 1440 60 V120 H0 Z" fill="#efe5d9" />
        <path d="M0 95 C 300 70, 600 115, 900 90 S 1300 75, 1440 92 V120 H0 Z" fill="#fbf8f4" />
      </svg>
    </div>
  );
}
