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

/**
 * Sleigh bells for `durMs`. `loud(ms)` (0..1) shapes the volume over time, so
 * the bells can fade as the sleigh flies off and swell as it comes back.
 * Each shake is a cluster of small metallic hits plus a burst of noise.
 */
export function sleighBells(durMs: number, loud: (ms: number) => number) {
  const c = audio();
  if (!c) return;
  const out = c.createGain();
  out.gain.value = 0.9;
  out.connect(c.destination);
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 900;
  hp.connect(out);

  // One short burst of white noise, reused for every shake.
  const noise = c.createBuffer(1, Math.floor(c.sampleRate * 0.06), c.sampleRate);
  const ch = noise.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);

  const t0 = c.currentTime + 0.03;
  for (let ms = 0, n = 0; ms < durMs; ms += 120, n++) {
    const v = Math.max(0, Math.min(1, loud(ms)));
    if (v < 0.03) continue;
    const t = t0 + ms / 1000 + (n % 2 ? 0.03 : 0);
    const accent = n % 4 === 0 ? 1.4 : 1;
    // three bells in the cluster, slightly out of step
    for (let k = 0; k < 3; k++) {
      const base = 2200 + Math.random() * 1400;
      const tk = t + k * 0.014;
      [1, 2.32, 4.1].forEach((r, j) => tone(c, hp, base * r, tk, Math.max(0.0002, (0.35 * v * accent) / (j + 1.5)), 0.22 - j * 0.05));
    }
    const src = c.createBufferSource();
    const g = c.createGain();
    src.buffer = noise;
    g.gain.value = 0.18 * v * accent;
    src.connect(g);
    g.connect(hp);
    src.start(t);
  }
}
