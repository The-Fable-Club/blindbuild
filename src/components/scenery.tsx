/** Snowy hills and pine trees along the bottom of the page. */
export function Tree({ className = "", tone = "#5b6b5c" }: { className?: string; tone?: string }) {
  return (
    <svg viewBox="0 0 60 100" className={className} aria-hidden>
      <path d="M30 0 L52 45 H40 L58 78 H2 L20 45 H8 Z" fill={tone} />
      <path d="M30 0 L38 16 L33 14 L30 18 L27 13 L22 16 Z" fill="#fff" opacity=".85" />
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
