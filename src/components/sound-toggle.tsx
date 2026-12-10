"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { setSoundOn, soundOn } from "@/lib/sfx";

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Mute switch for the sleigh bells and chimes. Remembered per device. */
export function SoundToggle({ className = "" }: { className?: string }) {
  const on = useSyncExternalStore(subscribe, soundOn, () => true);
  return (
    <button
      type="button"
      onClick={() => {
        setSoundOn(!on);
        listeners.forEach((fn) => fn());
      }}
      aria-label={on ? "Mute sound" : "Turn sound on"}
      aria-pressed={on}
      className={`grid size-10 place-items-center rounded-full border transition-colors duration-500 ${className}`}
    >
      {on ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
    </button>
  );
}
