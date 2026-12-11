"use client";

/* Sound: one real sleigh-bell recording (public/sounds/sleigh-bells.mp3, CC0).
   Browsers only allow sound after a click, and every call here starts from one. */

const KEY = "bb-sound";
const SRC = "/sounds/sleigh-bells.mp3";
let clip: HTMLAudioElement | null = null;
let stopTimer: ReturnType<typeof setTimeout> | undefined;

export const soundOn = () => typeof window !== "undefined" && localStorage.getItem(KEY) !== "off";
export const setSoundOn = (on: boolean) => {
  localStorage.setItem(KEY, on ? "on" : "off");
  if (!on) clip?.pause();
};

/** Load the clip ahead of time so the first spin isn't silent. */
export function preloadBells() {
  if (typeof window === "undefined" || clip) return;
  clip = new Audio(SRC);
  clip.preload = "auto";
  clip.volume = 0.9;
}

/** Ring the sleigh bells from the start; stop after `forMs` if given. */
export function sleighBells(forMs?: number) {
  if (!soundOn()) return;
  preloadBells();
  const a = clip!;
  clearTimeout(stopTimer);
  a.currentTime = 0;
  void a.play().catch(() => {});
  if (forMs) stopTimer = setTimeout(() => a.pause(), forMs);
}
