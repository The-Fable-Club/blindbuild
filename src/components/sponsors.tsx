"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight, BookOpen, Gift, Trophy } from "lucide-react";
import { ELEVENLABS, PRIZES, SPONSORS } from "@/lib/sponsors";

const ease = [0.65, 0, 0.35, 1] as const;
type Sponsor = (typeof SPONSORS)[number];
const byId = (id: Sponsor["id"]) => SPONSORS.find((s) => s.id === id)!;

/**
 * A sponsor's official logo, unaltered, linking to their site. ElevenLabs asks
 * for clear space equal to the logo's height on every side, so the padding is
 * the logo height for every sponsor.
 */
export function SponsorLogo({ s, dark, height = 22 }: { s: Sponsor; dark?: boolean; height?: number }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name} className="inline-block rounded-xl transition-opacity duration-500 hover:opacity-80" style={{ padding: height }}>
      <Image src={dark ? s.logo.onDark : s.logo.onLight} alt={s.name} width={Math.round(height * s.logo.ratio)} height={height} unoptimized className="block" style={{ height, width: "auto" }} />
    </a>
  );
}

/** "Powered by" bar: both sponsors, same logo height, near the top of every page. */
export function PoweredBy({ dark = true, className = "" }: { dark?: boolean; className?: string }) {
  return (
    <div className={`relative z-20 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-1 gap-y-1 px-4 md:justify-start md:gap-x-2 md:px-8 ${className}`}>
      <span className={`mr-1 hidden text-[10px] font-bold tracking-label min-[380px]:inline ${dark ? "text-cream/60" : "text-muted"}`}>POWERED BY</span>
      {SPONSORS.map((s) => (
        <span key={s.id} className="contents">
          {/* smaller on phones so both fit on one line; clear space still equals the logo height */}
          <span className="md:hidden">
            <SponsorLogo s={s} dark={dark} height={12} />
          </span>
          <span className="hidden md:inline">
            <SponsorLogo s={s} dark={dark} height={18} />
          </span>
        </span>
      ))}
    </div>
  );
}

/** Landing page: what the sponsors give, and who they are. */
export function PrizesSection({ n = "02" }: { n?: string }) {
  return (
    <section id="prizes" className="relative overflow-hidden bg-forest px-5 py-28 text-cream">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center gap-3 text-xs font-bold tracking-label text-peach">
          <span>{n}</span>
          <span className="h-px w-8 bg-peach/60" />
          <span>PRIZES AND SPONSORS</span>
        </div>
        <h2 className="mt-3 max-w-2xl font-display text-4xl font-extrabold md:text-5xl">Build something real. Win something real.</h2>
        <p className="mt-4 max-w-xl text-cream/70">The 1st, 2nd and 3rd place prizes go to every member of the team. Everyone who takes part gets a free month of ElevenLabs too.</p>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PRIZES.map((p, i) => {
            const top = i === 0;
            return (
              <motion.div
                key={p.who}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease }}
                className={`flex flex-col rounded-[1.5rem] p-6 ${top ? "bg-clay text-white lg:row-span-2" : "border border-cream/15 bg-cream/5"}`}
              >
                <div className={`flex items-center gap-2 text-xs font-bold tracking-label ${top ? "text-white/85" : "text-peach"}`}>
                  {i < 3 ? <Trophy className="size-4" /> : <Gift className="size-4" />} {p.who.toUpperCase()}
                </div>
                <ul className="mt-4 space-y-4">
                  {p.what.map((w) => (
                    <li key={w.text}>
                      <div className={`font-display leading-snug font-bold ${top ? "text-2xl" : "text-lg"}`}>{w.text}</div>
                      <div className={`mt-0.5 text-sm ${top ? "text-white/75" : "text-cream/60"}`}>
                        from {byId(w.sponsor).name}
                        {w.value ? ` · ${w.value}` : ""}
                      </div>
                    </li>
                  ))}
                </ul>
                {p.note && <p className={`mt-auto pt-5 text-xs ${top ? "text-white/75" : "text-cream/55"}`}>{p.note}</p>}
              </motion.div>
            );
          })}
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-2">
          {SPONSORS.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.1, ease }}
              className="flex flex-col rounded-[1.5rem] border border-cream/15 bg-forest-2/60 p-4"
            >
              <SponsorLogo s={s} dark height={26} />
              <p className="px-2 text-sm text-cream/70">{s.blurb}</p>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 px-2 pb-2 text-sm font-semibold text-peach hover:underline">
                {s.url.replace("https://", "")} <ArrowUpRight className="size-3.5" />
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Thin footer: organiser and sponsors. */
export function SponsorFooter({ dark = true }: { dark?: boolean }) {
  return (
    <footer className={`relative z-10 border-t px-5 py-8 ${dark ? "border-cream/10 bg-forest-2 text-cream/70" : "border-line bg-paper text-muted"}`}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
        <div className="text-sm">
          Organised by{" "}
          <a href="https://thefableclub.com" target="_blank" rel="noopener noreferrer" className={`font-semibold hover:underline ${dark ? "text-cream" : "text-ink"}`}>
            The Fable Club
          </a>
          , VIT Chennai
        </div>
        <div className="flex flex-wrap items-center gap-x-2">
          <span className="mr-1 text-xs font-bold tracking-label">SPONSORED BY</span>
          {SPONSORS.map((s) => (
            <SponsorLogo key={s.id} s={s} dark={dark} height={16} />
          ))}
        </div>
      </div>
    </footer>
  );
}

/** Brief page: the free ElevenLabs month, their hacker guide, and the prizes. */
export function SponsorPerks() {
  const el = byId("elevenlabs");
  return (
    <section className="mt-16">
      <div className="flex items-center gap-4">
        <span className="text-xs font-semibold tracking-label text-clay">PERKS AND PRIZES</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="card p-6">
          <div className="-mx-4 -mt-4">
            <SponsorLogo s={el} height={18} />
          </div>
          <h3 className="mt-1 font-display text-xl font-bold">A free month of ElevenLabs Creator</h3>
          <p className="mt-1 text-sm text-muted">For everyone taking part. Codes should be ready around the start of the event.</p>
          <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm">
            <li>
              Join the{" "}
              <a href={ELEVENLABS.discord} target="_blank" rel="noopener noreferrer" className="font-semibold text-clay underline-offset-4 hover:underline">
                ElevenLabs Discord
              </a>
              .
            </li>
            <li>Open the #coupon-codes channel and click &ldquo;Start Redemption&rdquo;.</li>
            <li>Pick this event and use the email you registered with.</li>
            <li>The bot sends you your code.</li>
          </ol>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={ELEVENLABS.hackerGuide} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream transition-colors duration-500 hover:bg-clay">
              <BookOpen className="size-4" /> Hacker guide
            </a>
            <a href={ELEVENLABS.video} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold transition-colors duration-500 hover:border-clay hover:text-clay">
              How to claim (video)
            </a>
          </div>
        </div>
        <div className="card p-6">
          <div className="-mx-4 -mt-4 flex flex-wrap">
            {SPONSORS.map((s) => (
              <SponsorLogo key={s.id} s={s} height={18} />
            ))}
          </div>
          <h3 className="mt-1 font-display text-xl font-bold">Prizes</h3>
          <ul className="mt-3 divide-y divide-line text-sm">
            {PRIZES.filter((p) => p.who !== "Everyone who takes part").map((p) => (
              <li key={p.who} className="py-2.5">
                <div className="font-semibold">{p.who}</div>
                <div className="text-muted">{p.what.map((w) => w.text).join(" + ")}</div>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">Every member of a winning team gets the prize. Make sure your team&apos;s GitHub usernames are in your submission.</p>
        </div>
      </div>
    </section>
  );
}
