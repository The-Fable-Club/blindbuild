"use client";

/**
 * Scroll playground: an experiment with scroll-driven motion (GSAP ScrollTrigger
 * + Lenis smooth scroll). Not linked into the event flow; parts that work can be
 * lifted into the main site later.
 *
 *  1. Parallax depth layers  - hills/trees/snow move at different speeds
 *  2. Pinned slot machine    - scroll scrubs the reels forwards AND backwards
 *  3. Horizontal timeline    - vertical scroll drives a sideways track
 *  4. Card fan in 3D         - the brief cards deal out as you scroll
 *  5. Scrubbed text reveal   - words light up with scroll position
 */

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { ArrowLeft, Compass, Database, UserRound, Zap } from "lucide-react";
import { Tree } from "@/components/scenery";
import { SnowCap } from "@/components/brand";
import { DECOYS } from "@/lib/decoys";
import { TIMELINE } from "@/lib/event";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const REELS = [
  { label: "DATASET", items: DECOYS.dataset, land: "IPL ball-by-ball" },
  { label: "USER", items: DECOYS.user, land: "Hosteller" },
  { label: "MISSION", items: DECOYS.mission, land: "Find patterns" },
] as const;
const ROWS = 22;

export default function Playground() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
      const lenis = new Lenis({ lerp: 0.09 });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      /* 1. parallax hero ------------------------------------------------ */
      gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((el) => {
        const d = Number(el.dataset.depth);
        gsap.to(el, { yPercent: d * 60, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true } });
      });
      gsap.to("#hero-title", { scale: 0.7, opacity: 0, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "70% top", scrub: true } });

      /* 2. pinned slot machine ----------------------------------------- */
      const tl = gsap.timeline({
        scrollTrigger: { trigger: "#machine", start: "top top", end: "+=2400", scrub: 0.6, pin: true, anticipatePin: 1 },
      });
      tl.to("#lever-ball", { y: 120, duration: 0.6, ease: "power2.in" }, 0).to("#lever-ball", { y: 0, duration: 0.6, ease: "back.out(2)" }, 0.6);
      gsap.utils.toArray<HTMLElement>(".pg-strip").forEach((strip, i) => {
        tl.to(strip, { yPercent: -((ROWS - 1) / ROWS) * 100, duration: 2.2 + i * 0.9, ease: "power3.out" }, 0.4);
      });
      tl.fromTo("#machine-caption", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6 }, 3.6);
      tl.to("#machine-glow", { opacity: 1, scale: 1.15, duration: 0.6 }, 3.6);

      /* 3. horizontal timeline ----------------------------------------- */
      const track = document.querySelector<HTMLElement>("#track")!;
      gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth + 80),
        ease: "none",
        scrollTrigger: { trigger: "#horizontal", start: "top top", end: () => `+=${track.scrollWidth}`, scrub: 1, pin: true, invalidateOnRefresh: true },
      });
      gsap.to("#track-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: "#horizontal", start: "top top", end: () => `+=${track.scrollWidth}`, scrub: true },
      });

      /* 4. card fan ---------------------------------------------------- */
      const cards = gsap.utils.toArray<HTMLElement>(".pg-card");
      const fan = gsap.timeline({ scrollTrigger: { trigger: "#fan", start: "top top", end: "+=1600", scrub: 0.8, pin: true } });
      cards.forEach((c, i) => {
        const mid = (cards.length - 1) / 2;
        fan.fromTo(
          c,
          { y: 260, rotateX: 60, rotateZ: 0, x: 0, opacity: 0 },
          { y: Math.abs(i - mid) * 22, rotateX: 0, rotateZ: (i - mid) * 7, x: (i - mid) * 190, opacity: 1, duration: 1, ease: "power2.out" },
          i * 0.35,
        );
      });
      fan.to(cards[cards.length - 1], { rotateY: 180, duration: 0.8 }, "+=0.2");

      /* 5. text reveal ------------------------------------------------- */
      gsap.fromTo(
        ".pg-word",
        { opacity: 0.12, y: 12 },
        { opacity: 1, y: 0, stagger: 0.12, ease: "none", scrollTrigger: { trigger: "#reveal", start: "top 70%", end: "bottom 60%", scrub: true } },
      );

      return () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="bg-cream text-ink">
      <Link href="/" className="fixed top-5 left-5 z-50 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream">
        <ArrowLeft className="size-4" /> Back
      </Link>
      <div className="fixed top-5 right-5 z-50 rounded-full bg-clay px-4 py-2 text-xs font-bold tracking-label text-white">PLAYGROUND</div>

      {/* 1. parallax hero */}
      <section id="hero" className="relative h-[130vh] overflow-hidden">
        <div data-depth="0.2" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,#fbe9dd,transparent_60%)]" />
        <div id="hero-title" className="sticky top-0 flex h-screen flex-col items-center justify-center text-center">
          <div className="text-xs font-semibold tracking-label text-clay">SCROLL DOWN</div>
          <h1 className="mt-4 font-display text-[16vw] leading-[0.85] font-extrabold tracking-[-0.04em] md:text-[11rem]">
            BLIND<br />BUILD<span className="text-clay">.</span>
          </h1>
        </div>
        <div data-depth="-0.15" className="pointer-events-none absolute inset-x-0 bottom-0 h-[55vh]">
          <svg viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute bottom-0 h-full w-full">
            <path d="M0 160 C 300 60, 500 220, 800 130 S 1300 60, 1440 140 V300 H0 Z" fill="#efe5d9" />
          </svg>
        </div>
        <div data-depth="-0.45" className="pointer-events-none absolute inset-x-0 bottom-0 h-[45vh]">
          <Tree className="absolute bottom-[30%] left-[8%] h-48" />
          <Tree className="absolute bottom-[28%] left-[16%] h-28" tone="#6d7d6e" />
          <Tree className="absolute right-[10%] bottom-[30%] h-56" />
          <Tree className="absolute right-[20%] bottom-[26%] h-32" tone="#6d7d6e" />
        </div>
        <div data-depth="-0.8" className="pointer-events-none absolute inset-x-0 bottom-0 h-[30vh]">
          <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="absolute bottom-0 h-full w-full">
            <path d="M0 120 C 360 60, 720 170, 1080 100 S 1400 90, 1440 110 V200 H0 Z" fill="#fbf8f4" />
          </svg>
          <Tree className="absolute bottom-[40%] left-[2%] h-64" tone="#2c3a31" />
          <Tree className="absolute right-[3%] bottom-[35%] h-72" tone="#2c3a31" />
        </div>
      </section>

      {/* 2. pinned machine */}
      <section id="machine" className="relative flex h-screen flex-col items-center justify-center overflow-hidden bg-paper">
        <div className="text-xs font-semibold tracking-label text-clay">PINNED · SCROLL SCRUBS THE REELS (TRY SCROLLING BACK UP)</div>
        <div className="relative mt-10 flex items-center">
          <div id="machine-glow" className="absolute -inset-10 rounded-[3rem] bg-clay/25 opacity-0 blur-3xl" />
          <div className="relative rounded-[2rem] border-b-[10px] border-forest-2 bg-forest p-4">
            <SnowCap className="absolute -top-5 -left-3 w-52" />
            <div className="grid grid-cols-3 gap-3">
              {REELS.map((r) => (
                <div key={r.label} className="reel-face relative h-40 w-36 overflow-hidden rounded-2xl md:w-48">
                  <div className="pg-strip absolute inset-x-0 top-0" style={{ height: `${ROWS * 100}%` }}>
                    {Array.from({ length: ROWS }, (_, i) => (
                      <div key={i} className="flex flex-col items-center justify-center px-2 text-center" style={{ height: `${100 / ROWS}%` }}>
                        <div className="text-[10px] font-semibold tracking-label text-clay">{r.label}</div>
                        <div className={`font-display font-semibold ${i === ROWS - 1 ? "text-ink" : "text-ink/55"}`}>{i === ROWS - 1 ? r.land : r.items[(i * 7) % r.items.length]}</div>
                      </div>
                    ))}
                  </div>
                  <div className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_10px_14px_-8px_rgba(0,0,0,0.25),inset_0_-10px_14px_-8px_rgba(0,0,0,0.22)]" />
                </div>
              ))}
            </div>
          </div>
          <div className="relative ml-4 h-[200px] w-12">
            <div className="absolute top-0 left-1/2 h-[150px] w-2.5 -translate-x-1/2 rounded-full bg-forest" />
            <div id="lever-ball" className="absolute top-0 left-1/2 -ml-5 size-10 rounded-full bg-[radial-gradient(circle_at_35%_30%,#e08a5e,#c4643b_55%,#8f4120)]" />
          </div>
        </div>
        <p id="machine-caption" className="mt-10 font-display text-2xl font-bold opacity-0">
          IPL data, for a hosteller, to <span className="text-clay">find patterns</span>.
        </p>
      </section>

      {/* 3. horizontal */}
      <section id="horizontal" className="relative h-screen overflow-hidden bg-forest text-cream">
        <div className="absolute top-20 left-10 text-xs font-semibold tracking-label text-peach">PINNED · VERTICAL SCROLL → SIDEWAYS TRACK</div>
        <div className="absolute inset-x-10 bottom-10 h-1 origin-left rounded-full bg-cream/15">
          <div id="track-progress" className="h-full origin-left scale-x-0 rounded-full bg-clay" />
        </div>
        <div id="track" className="flex h-full items-center gap-6 pl-10 will-change-transform">
          <div className="w-[60vw] shrink-0 md:w-[34vw]">
            <h2 className="font-display text-6xl leading-none font-extrabold md:text-8xl">The day,<br />sideways.</h2>
          </div>
          {TIMELINE.map((t, i) => (
            <div key={t.title} className={`flex h-[52vh] w-[70vw] shrink-0 flex-col justify-between rounded-[2rem] p-8 md:w-[28vw] ${t.key ? "bg-clay text-white" : "bg-cream text-ink"}`}>
              <div className="font-display text-sm font-bold tracking-label opacity-70">{String(i + 1).padStart(2, "0")}</div>
              <div>
                <div className="font-display text-5xl font-extrabold tabular-nums">{t.at}</div>
                <div className="mt-3 font-display text-2xl font-bold">{t.title}</div>
                <p className="mt-2 opacity-75">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. card fan */}
      <section id="fan" className="relative flex h-screen flex-col items-center justify-center overflow-hidden bg-blush" style={{ perspective: 1200 }}>
        <div className="absolute top-12 text-xs font-semibold tracking-label text-clay">PINNED · 3D CARD DEAL</div>
        <div className="relative h-80 w-56">
          {[
            { k: "DATASET", v: "IPL ball-by-ball", I: Database, dark: true },
            { k: "USER", v: "First-year hosteller", I: UserRound },
            { k: "MISSION", v: "Find hidden patterns", I: Compass },
            { k: "CURVEBALL", v: "Works offline", I: Zap, clay: true },
          ].map(({ k, v, I, dark, clay }) => (
            <div key={k} className="pg-card absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
              <div className={`absolute inset-0 flex flex-col justify-between rounded-[1.5rem] p-6 shadow-2xl [backface-visibility:hidden] ${dark ? "bg-forest text-cream" : clay ? "bg-ink text-cream" : "bg-paper"}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-label text-clay">{k}</span>
                  <I className="size-5 text-clay" />
                </div>
                <div className="font-display text-2xl leading-tight font-bold">{clay ? "?" : v}</div>
              </div>
              <div className="absolute inset-0 flex flex-col justify-between rounded-[1.5rem] bg-clay p-6 text-white shadow-2xl [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span className="text-[10px] font-bold tracking-label">{k}</span>
                <div className="font-display text-2xl leading-tight font-bold">{v}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. text reveal */}
      <section id="reveal" className="flex min-h-[140vh] items-center justify-center bg-cream px-6">
        <p className="max-w-5xl text-center font-display text-5xl leading-[1.05] font-extrabold tracking-tight md:text-8xl">
          {"Think you can build something out of anything?".split(" ").map((w, i) => (
            <span key={i} className={`pg-word inline-block pr-[0.25em] ${w.startsWith("anything") ? "text-clay" : ""}`}>
              {w}
            </span>
          ))}
        </p>
      </section>

      <section className="flex h-[60vh] flex-col items-center justify-center gap-6 bg-forest text-cream">
        <p className="text-cream/70">End of the playground. Tell me which bits to keep.</p>
        <Link href="/" className="rounded-full bg-clay px-6 py-3 font-semibold text-white">
          Back to the site
        </Link>
      </section>
    </div>
  );
}
