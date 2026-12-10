import Link from "next/link";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`font-display text-lg font-bold tracking-tight ${className || "text-ink"}`}>
      the fable <span className="text-clay">club</span>
    </Link>
  );
}

export function SnowCap({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 60" className={className} aria-hidden>
      <path
        d="M8 46 C 4 24, 26 10, 52 14 C 66 2, 98 0, 116 12 C 136 4, 168 6, 182 20 C 204 18, 220 32, 212 46 C 206 56, 196 52, 188 50 C 180 60, 164 58, 158 50 C 146 58, 128 56, 122 48 C 108 56, 90 54, 84 46 C 72 54, 54 54, 50 46 C 38 54, 20 56, 8 46 Z"
        fill="#fffdfa"
      />
      <path d="M30 22 C 60 12, 120 10, 180 22" stroke="#e9e1d7" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}
