"use client";

/* Small sound effects, synthesised with Web Audio (no audio files). Browsers
   only allow sound after a click, and every effect here starts from one. */

const KEY = "bb-sound";
let ctx: AudioContext | null = null;

export const soundOn = () => typeof window !== "undefined" && localStorage.getItem(KEY) !== "off";
export const setSoundOn = (on: boolean) => localStorage.setItem(KEY, on ? "on" : "off");

function audio() {
  if (!soundOn()) return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(c: AudioContext, out: AudioNode, freq: number, t: number, peak: number, decay: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + decay + 0.05);
}

/** Bell notes (Hz) at the given times (ms from now). */
export function chime(notes: number[], atMs: number[]) {
  const c = audio();
  if (!c) return;
  const out = c.createGain();
  out.gain.value = 0.3;
  out.connect(c.destination);
  notes.forEach((f, i) => {
    const t = c.currentTime + (atMs[i] ?? 0) / 1000;
    tone(c, out, f, t, 0.22, 1.4);
    tone(c, out, f * 2.76, t, 0.05, 0.8);
  });
}

/** Sleigh bells that swell and fade over `durMs`, then a chime per landing. */
export function sleighBells(durMs: number, landsMs: number[]) {
  const c = audio();
  if (!c) return;
  const out = c.createGain();
  out.gain.value = 0.3;
  out.connect(c.destination);
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1800;
  hp.connect(out);
  const t0 = c.currentTime + 0.05;
  const dur = durMs / 1000;
  for (let s = 0.1, n = 0; s < dur; s += 0.075, n++) {
    const env = Math.sin(Math.PI * Math.min(1, s / dur));
    const amp = 0.18 * env * (n % 4 === 0 ? 1.6 : 1);
    const base = 2600 + Math.random() * 1600;
    [1, 1.47, 2.09].forEach((r, k) => tone(c, hp, base * r, t0 + s + Math.random() * 0.02, Math.max(0.0002, amp / (k + 1)), 0.16));
  }
  const sorted = [...landsMs].sort((a, b) => a - b);
  chime([1318.5, 1568, 2093].slice(0, sorted.length), sorted);
}
