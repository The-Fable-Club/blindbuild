"use client";

import { motion, useAnimate } from "motion/react";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, KeyRound, Loader2 } from "lucide-react";
import { Snow } from "@/components/snow";
import { Scenery } from "@/components/scenery";
import { Header } from "@/components/header";
import { SnowCap } from "@/components/brand";
import { Snowman, SnowmanBubble, type SnowmanMood } from "@/components/snowman";
import { api } from "@/lib/client";

const ease = [0.65, 0, 0.35, 1] as const;

export default function Login() {
  const [kind, setKind] = useState<"team" | "admin">("team");
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [scope, animate] = useAnimate();
  const [mood, setMood] = useState<SnowmanMood>("idle");
  const [bump, setBump] = useState(0);
  const said =
    mood === "no" && error
      ? { text: `${error} Try again?`, tone: "error" as const }
      : mood === "yes"
        ? { text: "You're in. Good luck out there!", tone: "good" as const }
        : busy
          ? { text: "Checking the list…", tone: "plain" as const }
          : mood === "peek"
            ? { text: "Not looking, promise!", tone: "plain" as const }
            : { text: kind === "team" ? "Hi there! Enter the Team ID and password shared by the organisers." : "Organisers, this way.", tone: "plain" as const };
  const react = (m: SnowmanMood) => {
    setMood(m);
    setBump((b) => b + 1);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ role: string; next: string }>("/api/login", { kind, id, password });
      // Teams go back where they were heading (/spin or /brief); admins to the dashboard.
      const want = new URLSearchParams(window.location.search).get("next");
      const safe = want && /^\/(spin|brief)$/.test(want) ? want : null;
      // The snowman waves you through and the card slides off before the page changes.
      react("yes");
      await animate(scope.current, { x: [0, -8, 60], opacity: [1, 1, 0] }, { duration: 0.7, delay: 0.5, ease: [0.65, 0, 0.35, 1] });
      window.location.href = r.role === "team" && safe ? safe : r.next;
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
      react("no");
      animate(scope.current, { x: [0, -12, 10, -6, 4, 0] }, { duration: 0.5 });
    }
  };

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden">
      <Snow />
      <Header />
      <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-10">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} className="relative w-full max-w-md">
          <Link href="/" className="group mb-8 inline-flex items-center gap-2 rounded-full border border-line bg-cream/80 px-4 py-2 text-sm font-semibold text-ink transition-colors duration-500 hover:border-clay hover:text-clay">
            <ArrowLeft className="size-4 transition-transform duration-500 group-hover:-translate-x-1" /> Back
          </Link>
          {/* The snowman: beside the card on wide screens, above it on phones. */}
          <div className="pointer-events-none mb-4 flex items-end gap-3 lg:absolute lg:right-full lg:bottom-0 lg:mr-6 lg:mb-0 lg:w-72 lg:flex-col-reverse lg:items-center lg:gap-1">
            <Snowman mood={mood} bump={bump} className="w-20 shrink-0 lg:w-60" />
            <SnowmanBubble text={said.text} tone={said.tone} className="mb-6 flex-1 lg:mb-0 lg:w-full" />
          </div>
          <div className="relative">
            <SnowCap className="absolute -top-6 -left-4 z-10 w-44" />
            <form ref={scope} onSubmit={submit} className="relative rounded-[2rem] border-b-[10px] border-forest-2 bg-forest p-7 text-cream shadow-2xl md:p-9">
              <div className="flex items-center gap-3 pt-3">
                <KeyRound className="size-6 text-peach" />
                <h1 className="font-display text-2xl font-bold">{kind === "team" ? "Team login" : "Organiser login"}</h1>
              </div>
              <p className="mt-2 text-sm text-cream/70">
                {kind === "team" ? "Use the Team ID and password shared by the organisers." : "Admins get the organiser dashboard."}
              </p>

              <div className="relative mt-6 grid grid-cols-2 rounded-full bg-forest-2 p-1 text-sm font-semibold">
                <motion.div
                  className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-cream"
                  animate={{ x: kind === "team" ? 0 : "100%" }}
                  transition={{ duration: 0.6, ease }}
                />
                {(["team", "admin"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k)}
                    className={`relative z-10 rounded-full py-2 transition-colors duration-500 ${kind === k ? "text-ink" : "text-cream/70"}`}
                  >
                    {k === "team" ? "Team" : "Admin"}
                  </button>
                ))}
              </div>

              <label className="mt-6 block">
                <span className="text-[10px] font-semibold tracking-label text-peach">{kind === "team" ? "TEAM ID" : "USERNAME"}</span>
                <input
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  autoComplete="username"
                  autoCapitalize={kind === "team" ? "characters" : "none"}
                  placeholder={kind === "team" ? "BB-07" : "admin"}
                  className="field mt-1.5 text-ink uppercase placeholder:normal-case"
                  style={kind === "admin" ? { textTransform: "none" } : undefined}
                  required
                />
              </label>
              <label className="mt-4 block">
                <span className="text-[10px] font-semibold tracking-label text-peach">PASSWORD</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setMood("peek")}
                  onBlur={() => setMood((m) => (m === "peek" ? "idle" : m))}
                  autoComplete="current-password"
                  className="field mt-1.5 text-ink"
                  required
                />
              </label>

              {error && (
                <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-xl bg-clay/20 px-4 py-2.5 text-sm text-peach">
                  {error}
                </motion.p>
              )}

              <button disabled={busy} className="group mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-clay py-3.5 font-semibold text-white transition-colors duration-500 hover:bg-clay-2 disabled:opacity-70">
                {busy ? <Loader2 className="size-5 animate-spin" /> : <>Let me in <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" /></>}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
      <Scenery />
    </main>
  );
}
