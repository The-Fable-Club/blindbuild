"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Clock, MapPin } from "lucide-react";
import { Snow } from "@/components/snow";
import { Scenery } from "@/components/scenery";
import { Header } from "@/components/header";
import { SlotMachine } from "@/components/slot-machine";
import { BRIEF_REELS } from "@/components/reels";
import { decoyStrip } from "@/lib/decoys";
import { EVENT } from "@/lib/event";

const ease = [0.65, 0, 0.35, 1] as const;
const rise = (d = 0) => ({ initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease } });

export default function Home() {
  const [spinId, setSpinId] = useState(0);
  const [values, setValues] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);

  const demoSpin = () => {
    if (busy) return;
    setBusy(true);
    setValues([decoyStrip("dataset", 1)[0], decoyStrip("user", 1)[0], decoyStrip("mission", 1)[0]]);
    setSpinId((s) => s + 1);
  };

  // Attract mode: the machine spins itself every few seconds.
  useEffect(() => {
    const first = setTimeout(demoSpin, 1600);
    const id = setInterval(() => !document.hidden && demoSpin(), 7000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <Snow />
      <Header
        right={
          <Link href="/login" className="group inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream transition-colors duration-500 hover:bg-clay">
            Team login <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
        }
      />

      <section className="relative z-10 mx-auto max-w-6xl px-5 pt-6 md:px-8 md:pt-10">
        <motion.div {...rise(0.05)} className="flex items-center gap-5">
          <span className="text-xs font-semibold tracking-label">PRESENTS</span>
          <span className="h-px flex-1 bg-ink/80" />
          <span className="hidden text-[11px] tracking-label text-muted md:block">VIT CHENNAI · OFFICE OF STUDENT WELFARE</span>
        </motion.div>

        <div className="mt-6 grid items-center gap-10 lg:grid-cols-[auto_1fr]">
          <div>
            <h1 className="font-display text-[19vw] leading-[0.86] font-extrabold tracking-[-0.04em] sm:text-[8.5rem] lg:text-[8rem] xl:text-[8.75rem]">
              <motion.span {...rise(0.15)} className="block">BLIND</motion.span>
              <motion.span {...rise(0.3)} className="block">
                BUILD<span className="text-clay">.</span>
              </motion.span>
            </h1>
            <motion.p {...rise(0.45)} className="mt-6 text-xs font-semibold tracking-label md:text-sm">
              A 6-HOUR AI BUILD COMPETITION
            </motion.p>
            <motion.p {...rise(0.55)} className="mt-5 max-w-md text-lg text-ink/75">
              Spin a random <b className="text-ink">dataset</b>, <b className="text-ink">user</b> and <b className="text-ink">mission</b>. Build an
              AI-powered product for it, then adapt to a <span className="rounded-full bg-peach px-2.5 py-0.5 text-ink">curveball</span>.
            </motion.p>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.92, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.1, delay: 0.35, ease }} className="flex justify-center lg:justify-end">
            <SlotMachine reels={BRIEF_REELS} values={values} spinId={spinId} onPull={demoSpin} onSpinEnd={() => setBusy(false)} leverDisabled={busy} />
          </motion.div>
        </div>

        <motion.div {...rise(0.75)} className="mt-14 grid gap-3 rounded-[1.5rem] border border-line bg-blush/70 p-2 backdrop-blur-sm sm:grid-cols-3">
          {[
            { icon: CalendarDays, k: "DATE", v: EVENT.date },
            { icon: Clock, k: "TIME", v: EVENT.time },
            { icon: MapPin, k: "VENUE", v: EVENT.venue },
          ].map(({ icon: Icon, k, v }) => (
            <div key={k} className="flex items-center gap-4 rounded-2xl px-5 py-4">
              <Icon className="size-7 stroke-[1.5] text-clay" />
              <div>
                <div className="text-[10px] font-semibold tracking-label text-clay">{k}</div>
                <div className="font-display font-semibold">{v}</div>
              </div>
            </div>
          ))}
        </motion.div>
      </section>

      <section className="relative z-10 mx-auto mt-20 max-w-6xl px-5 md:px-8">
        <h2 className="font-display text-3xl font-bold md:text-4xl">How the day works</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {[
            ["01", "Log in", "Use the Team ID and password on the card you get at check-in."],
            ["02", "Spin", "Pull the lever for your dataset, user and mission. One respin allowed, and it is final."],
            ["03", "Build", "Six hours to ship an AI-powered product for your brief."],
            ["04", "Curveball", "After lunch, a second lever unlocks with a twist your product must absorb."],
          ].map(([n, t, d], i) => (
            <motion.div
              key={n}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, delay: i * 0.1, ease }}
              className={`rounded-[1.25rem] p-6 ${i === 3 ? "bg-forest text-cream" : "card"}`}
            >
              <div className="text-xs font-bold tracking-label text-clay">STEP {n}</div>
              <div className="mt-2 font-display text-xl font-bold">{t}</div>
              <p className={`mt-2 text-sm ${i === 3 ? "text-cream/75" : "text-muted"}`}>{d}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link href="/login" className="group inline-flex items-center gap-2 rounded-full bg-clay px-7 py-3.5 font-semibold text-white transition-colors duration-500 hover:bg-clay-2">
            I have my Team ID <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
          <Link href="/playground" className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-clay">
            Scroll playground (experiment)
          </Link>
        </div>
      </section>

      <Scenery className="mt-16" />
    </main>
  );
}
