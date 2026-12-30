"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, CheckCircle2, ChevronDown, Download, FileText } from "lucide-react";
import { Snow } from "@/components/snow";
import { Header } from "@/components/header";
import { ScrollStory } from "@/components/scroll-story";
import { PoweredBy, SponsorFooter } from "@/components/sponsors";
import { Moon, Stars, Village } from "@/components/night";
import { SmoothScroll } from "@/components/smooth-scroll";
import { WinnersShowcase } from "@/components/winners-showcase";
import { EVENT } from "@/lib/event";

const ease = [0.65, 0, 0.35, 1] as const;
const rise = (d = 0) => ({ initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease } });

export default function Home() {
  return (
    <main className="relative min-h-dvh overflow-x-clip">
      <SmoothScroll />

      {/* Hero: night sky over the village */}
      <div className="relative overflow-hidden bg-forest text-cream">
        <Snow dark contained density={0.7} />
        <Stars count={70} />
        <Moon className="absolute top-48 right-[5%] size-14 md:top-40 md:right-[4%] md:size-24" />
        <Header
          dark
          right={
            <Link href="/login" className="group inline-flex items-center gap-2 rounded-full border border-cream/25 bg-cream/5 px-5 py-2.5 text-sm font-semibold text-cream transition-colors duration-500 hover:border-peach hover:text-peach">
              Team login <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          }
        />

        <PoweredBy className="-mt-2" />

        <section className="relative z-10 mx-auto max-w-6xl px-5 pt-4 md:px-8 md:pt-6">
          <motion.div {...rise(0.05)} className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-peach/35 bg-peach/10 px-3.5 py-1 text-[11px] font-bold tracking-label text-peach">
              <CheckCircle2 className="size-3.5" /> EVENT CLOSED · {EVENT.closedDate.toUpperCase()}
            </span>
            <span className="h-px flex-1 bg-cream/30" />
            <span className="hidden text-[11px] tracking-label text-cream/60 md:block">VIT CHENNAI · OFFICE OF STUDENT WELFARE</span>
          </motion.div>

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[auto_1fr]">
            <div>
              <h1 className="font-display text-[19vw] leading-[0.86] font-extrabold tracking-[-0.04em] sm:text-[8.5rem] lg:text-[7.5rem] xl:text-[8.25rem]">
                <motion.span {...rise(0.15)} className="block">BLIND</motion.span>
                <motion.span {...rise(0.3)} className="block">
                  BUILD<span className="text-clay">.</span>
                </motion.span>
              </h1>
              <motion.p {...rise(0.45)} className="mt-6 text-xs font-semibold tracking-label text-peach md:text-sm">
                A 6-HOUR AI BUILD COMPETITION · RESULTS ANNOUNCED
              </motion.p>
              <motion.p {...rise(0.55)} className="mt-4 max-w-md text-base text-cream/75 md:text-lg">
                Teams spun a random <b className="text-cream">dataset</b>, <b className="text-cream">user</b> and <b className="text-cream">format</b>, built an
                AI product in 6 hours, and adapted to a <span className="rounded-full bg-peach px-2.5 py-0.5 text-ink">Snowball twist</span>.
              </motion.p>
              <motion.div {...rise(0.65)} className="mt-7 flex flex-wrap gap-3">
                <Link href="/brief" className="inline-flex items-center gap-2 rounded-full border border-cream/25 bg-cream/5 px-6 py-3 text-sm font-semibold transition-colors duration-500 hover:border-peach hover:text-peach">
                  <FileText className="size-4" /> My brief
                </Link>
                <a href="#s-draw" className="group inline-flex items-center gap-2 rounded-full border border-cream/25 bg-cream/5 px-6 py-3 text-sm font-semibold transition-colors duration-500 hover:border-peach hover:text-peach">
                  How it worked <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
                </a>
              </motion.div>
              <motion.a
                {...rise(0.72)}
                href="/blind-build-participant-guide.pdf"
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-peach underline-offset-4 hover:underline"
              >
                <Download className="size-4" /> Participant guide (PDF)
              </motion.a>
            </div>

            <WinnersShowcase />
          </div>

        </section>

        {/* The page keeps going: a nudge so nobody stops at the hero. */}
        <motion.a
          {...rise(1.1)}
          href="#s-draw"
          aria-label="Scroll down to see how it worked"
          className="relative z-10 mx-auto mt-10 flex w-fit flex-col items-center gap-1 text-[11px] font-bold tracking-label text-peach"
        >
          SCROLL TO SEE HOW IT WORKED
          <ChevronDown className="size-6 animate-bounce" />
        </motion.a>

        <Village className="relative z-[1] mt-6 h-28 md:h-40" snow="#f6efe7" />
      </div>

      <ScrollStory />
      <SponsorFooter />
    </main>
  );
}
