"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Download, FileText } from "lucide-react";
import { Snow } from "@/components/snow";
import { Header } from "@/components/header";
import { SlotMachine } from "@/components/slot-machine";
import { BRIEF_REELS } from "@/components/reels";
import { ScrollStory } from "@/components/scroll-story";
import { PoweredBy, SponsorFooter } from "@/components/sponsors";
import { Moon, Stars, Village } from "@/components/night";
import { SmoothScroll } from "@/components/smooth-scroll";

const ease = [0.65, 0, 0.35, 1] as const;
const rise = (d = 0) => ({ initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease } });

export default function Home() {
  const router = useRouter();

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
            <Link href="/login" className="group inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-sm font-semibold text-ink transition-colors duration-500 hover:bg-clay hover:text-white">
              Team login <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          }
        />

        <PoweredBy className="-mt-2" />

        <section className="relative z-10 mx-auto max-w-6xl px-5 pt-4 md:px-8 md:pt-6">
          <motion.div {...rise(0.05)} className="flex items-center gap-5">
            <span className="text-xs font-semibold tracking-label text-peach">PRESENTS</span>
            <span className="h-px flex-1 bg-cream/30" />
            <span className="hidden text-[11px] tracking-label text-cream/60 md:block">VIT CHENNAI · OFFICE OF STUDENT WELFARE</span>
          </motion.div>

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[auto_1fr]">
            <div>
              <h1 className="font-display text-[19vw] leading-[0.86] font-extrabold tracking-[-0.04em] sm:text-[8.5rem] lg:text-[8rem] xl:text-[8.75rem]">
                <motion.span {...rise(0.15)} className="block">BLIND</motion.span>
                <motion.span {...rise(0.3)} className="block">
                  BUILD<span className="text-clay">.</span>
                </motion.span>
              </h1>
              <motion.p {...rise(0.45)} className="mt-6 text-xs font-semibold tracking-label text-peach md:text-sm">
                A 6-HOUR AI BUILD COMPETITION
              </motion.p>
              <motion.p {...rise(0.55)} className="mt-5 max-w-md text-lg text-cream/75">
                Spin a random <b className="text-cream">dataset</b>, <b className="text-cream">user</b> and <b className="text-cream">format</b>. Build an
                AI-powered product for it, then adapt to a <span className="rounded-full bg-peach px-2.5 py-0.5 text-ink">Snowball twist</span>.
              </motion.p>
              <motion.div {...rise(0.65)} className="mt-8 flex flex-wrap gap-3">
                <Link href="/spin" className="group inline-flex items-center gap-2 rounded-full bg-clay px-7 py-3.5 font-semibold text-white shadow-[0_14px_30px_-12px_rgba(196,100,59,0.8)] transition-colors duration-500 hover:bg-clay-2">
                  Spin for your brief <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
                </Link>
                <Link href="/brief" className="inline-flex items-center gap-2 rounded-full border border-cream/25 bg-cream/5 px-7 py-3.5 font-semibold transition-colors duration-500 hover:border-peach hover:text-peach">
                  <FileText className="size-4" /> My brief
                </Link>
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

            <motion.div initial={{ opacity: 0, scale: 0.92, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.1, delay: 0.35, ease }} className="flex justify-center lg:justify-end">
              {/* Static on purpose: pulling the lever takes you to your real spin (login first). */}
              <SlotMachine night reels={BRIEF_REELS} values={null} spinId={0} onPull={() => router.push("/spin")} />
            </motion.div>
          </div>

        </section>

        {/* The page keeps going: a nudge so nobody stops at the hero. */}
        <motion.a
          {...rise(1.1)}
          href="#s-draw"
          aria-label="Scroll down to see how it works"
          className="relative z-10 mx-auto mt-10 flex w-fit flex-col items-center gap-1 text-[11px] font-bold tracking-label text-peach"
        >
          SCROLL TO SEE HOW IT WORKS
          <ChevronDown className="size-6 animate-bounce" />
        </motion.a>

        <Village className="relative z-[1] mt-6 h-28 md:h-40" snow="#f6efe7" />
      </div>

      <ScrollStory />
      <SponsorFooter />
    </main>
  );
}
