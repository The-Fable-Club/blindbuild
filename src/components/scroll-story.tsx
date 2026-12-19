"use client";

/**
 * The scroll-driven explainer under the landing hero (GSAP ScrollTrigger).
 * Smooth scrolling comes from <SmoothScroll> (Lenis) on the page.
 *
 *  01 The draw       pinned machine in 3D; scroll pulls the lever and rolls the reels
 *  02 Prizes        sponsor prizes and logos (plain section, no pin)
 *  03 Your brief     three cards fly in from depth and flip over to explain themselves
 *  03 Six hours      vertical scroll drives a sideways timeline; cards tilt as they pass
 *  04 Snowball twist an envelope turns, opens and lets its card rise out
 *  05 Ground rules   the rules tick in one by one; what to submit and what to bring
 *  End               words light up, then the lever (= login) button
 */

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AppWindow, ArrowRight, Database, FolderGit2, Laptop, Link2, NotebookPen, UserRound } from "lucide-react";
import { SnowCap } from "./brand";
import { PrizesSection } from "./sponsors";
import { Tree } from "./scenery";
import { DECOYS } from "@/lib/decoys";
import { RULES, TIMELINE } from "@/lib/event";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ROWS = 24;
const REELS = [
  { label: "DATASET", items: DECOYS.dataset, land: "Crop prices" },
  { label: "USER", items: DECOYS.user, land: "Small farmer" },
  { label: "FORMAT", items: DECOYS.mission, land: "Voice assistant" },
] as const;

const CARDS = [
  { k: "DATASET", I: Database, front: "Crop market prices", back: "What the product knows. Real data you must build on.", tone: "bg-forest text-cream" },
  { k: "TARGET USER", I: UserRound, front: "Small-scale farmer", back: "Who it helps. Their needs shape every decision.", tone: "bg-paper text-ink" },
  { k: "FORMAT", I: AppWindow, front: "Voice assistant", back: "How they use it: web app, chatbot, voice assistant and more.", tone: "bg-paper text-ink" },
];

const TWISTS = ["No screens", "Works offline", "One-hand use", "Slow internet only", "Low literacy", "Multilingual", "One minute", "Colour blind"];

export function ScrollStory() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ScrollTrigger.config({ ignoreMobileResize: true });
      const mm = gsap.matchMedia();

      /* depth band between hero and story */
      gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((el) => {
        gsap.fromTo(el, { yPercent: 0 }, { yPercent: Number(el.dataset.depth) * -40, ease: "none", scrollTrigger: { trigger: "#band", start: "top bottom", end: "bottom top", scrub: 1 } });
      });

      /* 01 the draw */
      const draw = gsap.timeline({ scrollTrigger: { trigger: "#s-draw", start: "top top", end: "+=2600", scrub: 1, pin: true, anticipatePin: 1 } });
      draw
        .fromTo("#m3d", { rotateX: 38, rotateY: -24, scale: 0.82, y: 60 }, { rotateX: 0, rotateY: 0, scale: 1, y: 0, duration: 1.2, ease: "power2.out" }, 0)
        .fromTo("#draw-copy-1", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2)
        .to("#lever-ball", { y: 130, duration: 0.5, ease: "power2.in" }, 1.2)
        .to("#lever-ball", { y: 0, duration: 0.7, ease: "back.out(2.2)" }, 1.7)
        .to("#draw-copy-1", { opacity: 0, y: -30, duration: 0.4 }, 1.4);
      gsap.utils.toArray<HTMLElement>(".pg-strip").forEach((strip, i) => {
        draw.to(strip, { yPercent: -((ROWS - 1) / ROWS) * 100, duration: 2 + i * 0.8, ease: "power3.out" }, 1.45);
      });
      draw
        .fromTo("#draw-copy-2", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, 4.4)
        .to("#m-glow", { opacity: 1, scale: 1.12, duration: 0.6 }, 4.4)
        .to("#m3d", { rotateY: 8, rotateX: -4, duration: 1, ease: "sine.inOut" }, 4.6);

      /* 02 brief cards */
      mm.add({ wide: "(min-width: 768px)", narrow: "(max-width: 767px)" }, (ctx) => {
        const wide = ctx.conditions?.wide;
        const gap = wide ? 300 : 0;
        const cards = gsap.utils.toArray<HTMLElement>(".b-card");
        const tl = gsap.timeline({ scrollTrigger: { trigger: "#s-brief", start: "top top", end: wide ? "+=2400" : "+=3000", scrub: 1, pin: true, anticipatePin: 1 } });
        cards.forEach((c, i) => {
          const mid = (cards.length - 1) / 2;
          tl.fromTo(
            c,
            { z: -900, y: 140, rotateX: 50, rotateZ: (i - mid) * -20, x: 0, opacity: 0 },
            { z: 0, y: wide ? Math.abs(i - mid) * 26 : i * 36 - 36, rotateX: 0, rotateZ: wide ? (i - mid) * 6 : 0, x: (i - mid) * gap, opacity: 1, duration: 1, ease: "power3.out" },
            i * 0.45,
          );
        });
        cards.forEach((c, i) => tl.to(c.querySelector(".b-inner"), { rotateY: 180, duration: 0.8, ease: "power2.inOut" }, 1.9 + i * 0.35));
        if (!wide) cards.forEach((c, i) => tl.to(c, { y: (i - 1) * 8, duration: 0.6 }, 1.9 + i * 0.35));
        // the worked example appears once the cards have flipped, while the section is still pinned
        tl.fromTo("#brief-example", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 2.7);
        tl.to({}, { duration: 0.6 }); // hold so it can be read before the pin releases
      });

      /* 03 sideways timeline */
      const track = document.querySelector<HTMLElement>("#track")!;
      const side = gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth + 64),
        ease: "none",
        scrollTrigger: { trigger: "#s-day", start: "top top", end: () => `+=${track.scrollWidth}`, scrub: 1, pin: true, invalidateOnRefresh: true },
      });
      gsap.to("#track-progress", { scaleX: 1, ease: "none", scrollTrigger: { trigger: "#s-day", start: "top top", end: () => `+=${track.scrollWidth}`, scrub: true } });
      gsap.utils.toArray<HTMLElement>(".t-card").forEach((c) => {
        gsap.fromTo(
          c,
          { rotateY: -32, z: -160, opacity: 0.35 },
          { rotateY: 0, z: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: c, containerAnimation: side, start: "left 95%", end: "left 45%", scrub: true } },
        );
      });

      /* 04 curveball envelope */
      const env = gsap.timeline({ scrollTrigger: { trigger: "#s-curve", start: "top top", end: "+=2200", scrub: 1, pin: true, anticipatePin: 1 } });
      env
        .fromTo("#env", { rotateY: -70, rotateX: 20, scale: 0.7, y: 80 }, { rotateY: 0, rotateX: 0, scale: 1, y: 0, duration: 1, ease: "power2.out" }, 0)
        .to("#env", { rotateZ: -4, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1)
        .to("#env-seal", { scale: 0, opacity: 0, duration: 0.3 }, 1.6)
        // #env is 3D, so pieces stack by depth: card behind the pocket, flap in
        // front while closed, then behind the card once it opens.
        .set("#env-card", { z: 1 }, 0)
        .set("#env-pocket", { z: 2 }, 0)
        .set("#env-flap", { z: 3 }, 0)
        .set("#env-seal", { z: 4 }, 0)
        .to("#env-flap", { rotateX: 180, duration: 0.7, ease: "power2.inOut" }, 1.8)
        .set("#env-flap", { z: -1 }, 2.15)
        .fromTo("#env-card", { y: 0 }, { y: -170, duration: 0.9, ease: "power3.out" }, 2.3)
        .fromTo("#curve-copy", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.6 }, 2.5);
      gsap.utils.toArray<HTMLElement>(".cb-chip").forEach((chip, i) => {
        env.fromTo(chip, { opacity: 0, z: -400, y: 40 }, { opacity: 1, z: 0, y: 0, duration: 0.6, ease: "power2.out" }, 0.4 + i * 0.12);
      });


      /* 05 ground rules: each rule flakes in */
      gsap.utils.toArray<HTMLElement>(".r-item").forEach((el) => {
        gsap.fromTo(el, { opacity: 0, x: -30, rotateY: -25 }, { opacity: 1, x: 0, rotateY: 0, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", end: "top 65%", scrub: 1 } });
      });
      gsap.utils.toArray<HTMLElement>(".s-card").forEach((el) => {
        gsap.fromTo(el, { opacity: 0, y: 50, rotateX: 25 }, { opacity: 1, y: 0, rotateX: 0, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", end: "top 70%", scrub: 1 } });
      });

      /* end: words */
      gsap.fromTo(".e-word", { opacity: 0.1, y: 18, rotateX: -60 }, { opacity: 1, y: 0, rotateX: 0, stagger: 0.12, ease: "power2.out", scrollTrigger: { trigger: "#s-end", start: "top 75%", end: "center 55%", scrub: 1 } });
      gsap.fromTo("#end-cta", { opacity: 0, y: 40, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, ease: "back.out(1.6)", scrollTrigger: { trigger: "#end-cta", start: "top 95%", end: "top 70%", scrub: 1 } });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative z-10">
      {/* depth band: hills and trees at different speeds */}
      <div id="band" className="pointer-events-none relative h-[42vh] overflow-hidden">
        <div data-depth="0.3" className="absolute inset-x-0 bottom-0 h-full">
          <svg viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute bottom-0 h-3/4 w-full">
            <path d="M0 160 C 300 60, 500 220, 800 130 S 1300 60, 1440 140 V300 H0 Z" fill="#efe5d9" />
          </svg>
        </div>
        <div data-depth="0.8" className="absolute inset-x-0 bottom-0 h-full">
          <Tree className="absolute bottom-[22%] left-[6%] h-40" />
          <Tree className="absolute bottom-[20%] left-[14%] h-24" tone="#6d7d6e" />
          <Tree className="absolute right-[8%] bottom-[24%] h-44" />
          <Tree className="absolute right-[17%] bottom-[18%] h-28" tone="#6d7d6e" />
        </div>
        <div data-depth="1.5" className="absolute inset-x-0 bottom-0 h-full">
          <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="absolute bottom-0 h-1/2 w-full">
            <path d="M0 120 C 360 60, 720 170, 1080 100 S 1400 90, 1440 110 V200 H0 Z" fill="#2c3a31" />
          </svg>
          {/* solid ground under the hill, so the parallax never opens a gap above The Draw */}
          <div className="absolute inset-x-0 top-full h-[80vh] bg-forest" />
        </div>
      </div>

      {/* 01 the draw */}
      <section id="s-draw" className="relative flex h-dvh flex-col items-center justify-center overflow-hidden bg-forest px-5 text-cream">
        <Kicker n="01" t="The draw" light />
        <div className="relative mt-8 flex items-center" style={{ perspective: 1400 }}>
          <div id="m3d" className="relative flex items-center will-change-transform" style={{ transformStyle: "preserve-3d" }}>
            <div id="m-glow" className="absolute -inset-12 rounded-[3rem] bg-clay/40 opacity-0 blur-3xl" />
            <div className="relative rounded-[2rem] border-b-[10px] border-[#18211c] bg-forest-2 p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] md:p-4">
              <SnowCap className="absolute -top-5 -left-3 w-36 md:w-52" />
              <div className="grid grid-cols-3 gap-2 md:gap-3">
                {REELS.map((r) => (
                  <div key={r.label} className="reel-face relative h-28 w-[5.3rem] overflow-hidden rounded-2xl text-ink sm:w-32 md:h-40 md:w-48">
                    <div className="pg-strip absolute inset-x-0 top-0 will-change-transform" style={{ height: `${ROWS * 100}%` }}>
                      {Array.from({ length: ROWS }, (_, i) => (
                        <div key={i} className="flex flex-col items-center justify-center px-1.5 text-center" style={{ height: `${100 / ROWS}%` }}>
                          <div className="text-[9px] font-semibold tracking-label text-clay md:text-[10px]">{r.label}</div>
                          <div className={`font-display text-xs font-semibold md:text-base ${i === ROWS - 1 ? "text-ink" : "text-ink/50"}`}>
                            {i === ROWS - 1 ? r.land : r.items[(i * 7 + r.label.length) % r.items.length]}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_10px_14px_-8px_rgba(0,0,0,0.25),inset_0_-10px_14px_-8px_rgba(0,0,0,0.22)]" />
                  </div>
                ))}
              </div>
            </div>
            <div className="relative ml-2 h-[190px] w-10 md:ml-4">
              <div className="absolute top-3 left-1/2 h-[140px] w-2.5 -translate-x-1/2 rounded-full bg-[#18211c]" />
              <div id="lever-ball" className="absolute top-0 left-1/2 -ml-5 size-10 rounded-full bg-[radial-gradient(circle_at_35%_30%,#e08a5e,#c4643b_55%,#8f4120)] shadow-lg" />
            </div>
          </div>
        </div>
        <div className="relative mt-10 h-24 w-full max-w-xl text-center">
          <p id="draw-copy-1" className="absolute inset-0 text-lg text-cream/80 md:text-xl">
            Log in with your Team ID and pull the lever. Three reels decide your <b className="text-cream">dataset</b>, <b className="text-cream">user</b> and <b className="text-cream">format</b>.
          </p>
          <p id="draw-copy-2" className="absolute inset-0 text-lg text-cream/80 opacity-0 md:text-xl">
            Don&apos;t like it? You get <b className="text-peach">one respin</b>. Your first brief vanishes for good and the second one is final.
          </p>
        </div>
      </section>

      {/* 02 prizes and sponsors: high up so sponsors are seen early */}
      <PrizesSection n="02" />

      {/* 03 the brief */}
      <section id="s-brief" className="relative flex h-dvh flex-col items-center justify-center overflow-hidden bg-blush px-5">
        <Kicker n="03" t="Your brief" />
        <h2 className="mt-3 max-w-2xl text-center font-display text-3xl font-bold md:text-5xl">Three cards. One product.</h2>
        <div className="relative mt-14 h-80 w-60 md:mt-16" style={{ perspective: 1400 }}>
          {CARDS.map(({ k, I, front, back, tone }) => (
            <div key={k} className="b-card absolute inset-0 will-change-transform" style={{ transformStyle: "preserve-3d" }}>
              <div className="b-inner relative h-full w-full" style={{ transformStyle: "preserve-3d" }}>
                <div className={`absolute inset-0 flex flex-col justify-between rounded-[1.5rem] p-6 shadow-2xl [backface-visibility:hidden] ${tone}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-label text-clay">{k}</span>
                    <I className="size-5 text-clay" />
                  </div>
                  <div className="font-display text-2xl leading-tight font-bold">{front}</div>
                </div>
                <div className="absolute inset-0 flex flex-col justify-between rounded-[1.5rem] bg-clay p-6 text-white shadow-2xl [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <span className="text-[10px] font-bold tracking-label text-white/80">{k}</span>
                  <p className="font-display text-lg leading-snug font-semibold">{back}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p id="brief-example" className="mt-16 max-w-xl text-center text-base text-ink/75 md:mt-20 md:text-lg">
          Put together: <b className="text-ink">a spoken assistant that reads price trends and tells a farmer where and when to sell</b>. &ldquo;Should I sell my tomatoes today?&rdquo; Every team gets a different mix.
        </p>
      </section>

      {/* 03 the day */}
      <section id="s-day" className="relative h-dvh overflow-hidden bg-forest text-cream">
        <div className="absolute top-24 left-8 md:left-12">
          <Kicker n="04" t="Six hours" light />
        </div>
        <div className="absolute inset-x-8 bottom-10 h-1 origin-left rounded-full bg-cream/15 md:inset-x-12">
          <div id="track-progress" className="h-full origin-left scale-x-0 rounded-full bg-clay" />
        </div>
        <div id="track" className="flex h-full items-center gap-5 pl-8 will-change-transform md:pl-12" style={{ perspective: 1200 }}>
          <div className="w-[78vw] shrink-0 md:w-[34vw]">
            <h2 className="font-display text-5xl leading-[0.95] font-extrabold md:text-7xl">
              The day,
              <br />
              <span className="text-peach">hour by hour.</span>
            </h2>
            <p className="mt-4 max-w-sm text-cream/70">Building runs from 9:30 AM, with Round 1 submission at 12:30 PM, the twist at 12:45 PM, and final evaluations from 4:00 to 5:00 PM. Your brief page has a clock that counts down to the deadline. Times may shift a little on the day.</p>
          </div>
          {TIMELINE.map((t, i) => (
            <div
              key={t.title}
              className={`t-card flex h-[50vh] w-[72vw] shrink-0 flex-col justify-between rounded-[2rem] p-7 will-change-transform md:w-[26vw] ${t.key ? "bg-clay text-white" : "bg-cream text-ink"}`}
            >
              <div className="font-display text-sm font-bold tracking-label opacity-70">{String(i + 1).padStart(2, "0")}</div>
              <div>
                <div className="font-display text-5xl font-extrabold tabular-nums">
                  {fmt(t.at).split(" ")[0]}
                  <span className="ml-1.5 text-xl opacity-70">{fmt(t.at).split(" ")[1]}</span>
                </div>
                <div className="mt-3 font-display text-2xl font-bold">{t.title}</div>
                <p className="mt-2 opacity-75">{t.desc}</p>
              </div>
            </div>
          ))}
          <div className="w-8 shrink-0" />
        </div>
      </section>

      {/* 04 the curveball */}
      <section id="s-curve" className="relative flex h-dvh items-center justify-center overflow-hidden bg-cream px-5">
        <div className="pointer-events-none absolute inset-0" style={{ perspective: 900 }}>
          {TWISTS.map((c, i) => (
            <span
              key={c}
              className="cb-chip absolute inline-flex items-center gap-2 rounded-full border border-line bg-paper py-2 pr-4 pl-2.5 text-sm font-semibold text-ink/70 shadow-sm"
              style={{ left: `min(${[6, 72, 14, 80, 4, 66, 22, 84][i]}%, calc(100% - 11rem))`, top: `${[14, 12, 72, 70, 42, 86, 88, 40][i]}%` }}
            >
              <KitIcon i={i} /> {c}
            </span>
          ))}
        </div>
        <div className="relative grid items-center gap-12 md:grid-cols-2">
          <div className="flex justify-center pt-40" style={{ perspective: 1000 }}>
            <div id="env" className="relative h-44 w-64 will-change-transform" style={{ transformStyle: "preserve-3d" }}>
              <div id="env-card" className="absolute inset-x-4 top-3 flex h-40 flex-col justify-between rounded-xl bg-ink p-5 text-cream shadow-xl">
                <span className="text-[10px] font-bold tracking-label text-peach">YOUR SNOWBALL TWIST</span>
                <span className="font-display text-2xl font-bold">Slow internet only</span>
              </div>
              <div id="env-pocket" className="absolute inset-0 rounded-2xl bg-paper shadow-[0_24px_50px_-20px_rgba(30,38,33,0.5)]" style={{ background: "linear-gradient(155deg, #fbf8f4 49.5%, #efe5d9 50%), #fbf8f4" }} />
              <div id="env-flap" className="absolute inset-x-0 top-0 h-1/2 origin-top" style={{ transformStyle: "preserve-3d" }}>
                <div className="h-full w-full bg-cream-2" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
              </div>
              <div id="env-seal" className="absolute top-1/2 left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-clay text-xl text-white shadow-md">
                ❄
              </div>
            </div>
          </div>
          <div id="curve-copy" className="max-w-md">
            <Kicker n="05" t="The Snowball twist" />
            <h2 className="mt-3 font-display text-4xl font-extrabold md:text-5xl">Then things might shift.</h2>
            <p className="mt-4 text-lg text-ink/70">
              At 12:45 PM, after the Round 1 submission deadline, the organisers release the Snowball twists. The envelope on your brief page wakes up: break the seal and take the letter out. No swaps. You adapt to it <i>without starting over</i>, and ignoring it will be penalised.
            </p>
          </div>
        </div>
      </section>

      {/* 05 ground rules */}
      <section className="relative bg-paper px-5 py-28">
        <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1.15fr_1fr]">
          <div style={{ perspective: 900 }}>
            <Kicker n="06" t="Ground rules" />
            <h2 className="mt-3 font-display text-4xl font-extrabold md:text-5xl">Fair, fast and from scratch.</h2>
            <ol className="mt-10 space-y-3">
              {RULES.map((r, i) => (
                <li key={r} className="r-item flex gap-4 rounded-2xl border border-line bg-cream/60 p-4 will-change-transform">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-forest font-display text-sm font-bold text-cream">{i + 1}</span>
                  <span className="pt-1 text-ink/85">{r}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-5 lg:pt-24" style={{ perspective: 900 }}>
            <div className="s-card rounded-[1.75rem] bg-forest p-7 text-cream will-change-transform">
              <div className="text-xs font-bold tracking-label text-peach">WHAT YOU SUBMIT · BEFORE THE DEADLINE</div>
              <ul className="mt-5 space-y-4">
                {[
                  { I: FolderGit2, t: "GitHub repository", d: "Must be public, with commit history from the event day." },
                  { I: Link2, t: "Deployment link", d: "A live, working URL of your product." },
                  { I: NotebookPen, t: "A short note", d: "What it does and how AI is used, in 100 words or fewer." },
                ].map(({ I, t, d }) => (
                  <li key={t} className="flex gap-3">
                    <I className="mt-0.5 size-5 shrink-0 text-peach" />
                    <div>
                      <div className="font-semibold">{t}</div>
                      <div className="text-sm text-cream/70">{d}</div>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-cream/70">All of it goes in the form on your brief page; your team, brief and twist are attached for you. You can edit it until the deadline. Check your repo opens in a private window first.</p>
            </div>
            <div className="s-card rounded-[1.75rem] border border-line bg-cream p-7 will-change-transform">
              <div className="flex items-center gap-2 text-xs font-bold tracking-label text-clay">
                <Laptop className="size-4" /> BRING
              </div>
              <ul className="mt-4 space-y-2 text-ink/80">
                <li>Your laptop and charger</li>
                <li>Your own API keys</li>
                <li>A GitHub account you can push from</li>
                <li>A team of 1 to 3 and a stable internet connection</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* end */}
      <section id="s-end" className="relative flex min-h-dvh flex-col items-center justify-center bg-forest px-6 py-24 text-cream">
        <p className="max-w-5xl text-center font-display text-5xl leading-[1.05] font-extrabold tracking-tight md:text-8xl" style={{ perspective: 800 }}>
          {"Think you can build something out of anything?".split(" ").map((w, i) => (
            <span key={i} className={`e-word inline-block origin-bottom pr-[0.25em] ${w.startsWith("anything") ? "text-clay" : ""}`}>
              {w}
            </span>
          ))}
        </p>
        <Link
          id="end-cta"
          href="/spin"
          className="group mt-14 inline-flex items-center gap-3 rounded-full bg-clay px-9 py-5 font-display text-xl font-bold text-white shadow-[0_20px_50px_-15px_rgba(196,100,59,0.8)] transition-colors duration-500 hover:bg-clay-2"
        >
          Pull the lever <ArrowRight className="size-5 transition-transform duration-500 group-hover:translate-x-1.5" />
        </Link>
        <p className="mt-4 text-sm text-cream/60">You&apos;ll log in with the Team ID shared by the organisers.</p>
      </section>
    </div>
  );
}

/** Tiny pieces of the Christmas kit for the curveball pills: snowflake, star, bell, holly. */
function KitIcon({ i }: { i: number }) {
  const k = i % 4;
  return (
    <svg viewBox="-12 -12 24 24" className="size-5 shrink-0" aria-hidden>
      {k === 0 && (
        <g stroke="#5b6b5c" strokeWidth="2" strokeLinecap="round">
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <line x1="0" y1="-10" x2="0" y2="10" />
              <path d="M-3 -7 L0 -4 L3 -7 M-3 7 L0 4 L3 7" fill="none" />
            </g>
          ))}
        </g>
      )}
      {k === 1 && <polygon points="0,-11 3,-3.5 11,-3.4 4.8,1.6 7,9.5 0,5 -7,9.5 -4.8,1.6 -11,-3.4 -3,-3.5" fill="#e2b46b" />}
      {k === 2 && (
        <g>
          <path d="M-8 5 C-8 -4 -4 -9 0 -9 C4 -9 8 -4 8 5 L10 8 L-10 8 Z" fill="#e2b46b" />
          <circle cx="0" cy="9.5" r="2.4" fill="#a9512c" />
          <circle cx="0" cy="-10" r="1.8" fill="none" stroke="#e2b46b" strokeWidth="1.5" />
        </g>
      )}
      {k === 3 && (
        <g>
          <path d="M0 0 C-3 -5 -9 -6 -11 -2 L-9 0 L-11 2 C-9 6 -3 5 0 0 Z" fill="#5b6b5c" />
          <path d="M0 0 C3 -5 9 -6 11 -2 L9 0 L11 2 C9 6 3 5 0 0 Z" fill="#2c3a31" />
          <circle cx="-2" cy="-2" r="3" fill="#c4643b" />
          <circle cx="2.5" cy="-1" r="3" fill="#a9512c" />
          <circle cx="0" cy="3" r="3" fill="#c4643b" />
        </g>
      )}
    </svg>
  );
}

function Kicker({ n, t, light }: { n: string; t: string; light?: boolean }) {
  return (
    <div className={`flex items-center gap-3 text-xs font-bold tracking-label ${light ? "text-peach" : "text-clay"}`}>
      <span>{n}</span>
      <span className={`h-px w-8 ${light ? "bg-peach/60" : "bg-clay/60"}`} />
      <span>{t.toUpperCase()}</span>
    </div>
  );
}

const fmt = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
