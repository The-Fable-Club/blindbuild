"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/lib/client";
import { Wordmark } from "./brand";

export function Header({ right, team, dark }: { right?: React.ReactNode; team?: { id: string; name: string } | null; dark?: boolean }) {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 md:px-8">
      <Wordmark className={dark ? "text-cream" : ""} />
      <div className="flex items-center gap-3">
        {right}
        {team && (
          <>
            <div className="hidden text-right sm:block">
              <div className={`text-[10px] tracking-label ${dark ? "text-cream/60" : "text-muted"}`}>TEAM {team.id}</div>
              <div className="font-display text-sm font-semibold">{team.name}</div>
            </div>
            <button
              onClick={logout}
              className={`grid size-10 place-items-center rounded-full border transition-colors duration-500 hover:text-clay ${dark ? "border-cream/20 bg-cream/5 text-cream/70" : "border-line bg-paper text-muted"}`}
              aria-label="Log out"
            >
              <LogOut className="size-4" />
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export function AdminBanner({ onReset }: { onReset?: () => void }) {
  return (
    <div className="relative z-20 bg-ink px-5 py-2.5 text-center text-xs text-cream md:text-sm">
      You are viewing the team pages as the <b>test team</b>. Spins here never use up real briefs.{" "}
      {onReset && (
        <button onClick={onReset} className="ml-2 underline decoration-clay underline-offset-4 hover:text-peach">
          Reset test team
        </button>
      )}
      <Link href="/admin" className="ml-3 underline decoration-clay underline-offset-4 hover:text-peach">
        Back to admin
      </Link>
    </div>
  );
}
