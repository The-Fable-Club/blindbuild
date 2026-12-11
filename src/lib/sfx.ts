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

// "Jingle Bells" (James Lord Pierpont, 1857; public domain): the chorus line
// "Jingle bells, jingle bells, jingle all the way". [note Hz, beats]
const E5 = 659.25, G5 = 783.99, C5 = 523.25, D5 = 587.33;
const JINGLE: [number, number][] = [
  [E5, 1], [E5, 1], [E5, 2],
  [E5, 1], [E5, 1], [E5, 2],
  [E5, 1], [G5, 1], [C5, 1.5], [D5, 0.5],
  [E5, 4],
];

/**
 * Plays the Jingle Bells chorus on bell tones, with a sleigh-bell shake on
 * every beat underneath. Steady volume. `beatMs` sets the tempo; returns the
 * length in ms.
 */
export function jingleBells(beatMs = 210) {
  const c = audio();
  const total = JINGLE.reduce((n, [, b]) => n + b, 0) * beatMs;
  if (!c) return total;
  const out = c.createGain();
  out.gain.value = 0.55;
  out.connect(c.destination);

  // shaker: one short burst of filtered noise, reused
  const noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.08), c.sampleRate);
  const ch = noise.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** 2;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 5000;
  hp.connect(out);

  const t0 = c.currentTime + 0.04;
  let at = 0;
  for (const [f, beats] of JINGLE) {
    const t = t0 + at / 1000;
    const len = Math.min(1.6, (beats * beatMs) / 1000 + 0.5);
    // glockenspiel-ish bell: fundamental plus two bright partials
    tone(c, out, f, t, 0.3, len);
    tone(c, out, f * 2, t, 0.08, len * 0.6);
    tone(c, out, f * 3.01, t, 0.04, len * 0.35);
    at += beats * beatMs;
  }
  for (let b = 0; b * beatMs < total; b++) {
    const src = c.createBufferSource();
    const g = c.createGain();
    src.buffer = noise;
    g.gain.value = b % 2 ? 0.35 : 0.5;
    src.connect(g);
    g.connect(hp);
    src.start(t0 + (b * beatMs) / 1000);
  }
  return total;
}
