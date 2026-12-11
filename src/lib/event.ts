// Event facts shown on the site (from the organiser's documentation).
export const EVENT = {
  date: "16 December 2026",
  dateShort: "Wed, 16 Dec",
  time: "8:00 AM – 5:00 PM",
  venue: "AB3 – 401",
  drawAt: "2026-12-16T08:50:00+05:30",
};

export const TIMELINE: { at: string; end?: string; title: string; desc: string; key?: boolean }[] = [
  { at: "08:00", end: "08:30", title: "Check-in", desc: "Attendance, seating, Wi-Fi, portal login check" },
  { at: "08:30", end: "08:50", title: "Opening", desc: "Welcome, rules briefing, judging criteria" },
  { at: "08:50", end: "09:15", title: "The Draw", desc: "Spinning should open around now; every team spins for its brief", key: true },
  { at: "09:15", title: "Build begins", desc: "The six-hour clock starts", key: true },
  { at: "10:45", title: "Checkpoint 1", desc: "A volunteer may come by for your one-line product idea" },
  { at: "12:30", end: "13:30", title: "Lunch", desc: "Staggered; eat in shifts and keep building" },
  { at: "13:30", title: "The Curveball", desc: "Curveballs may drop soon; keep an eye on your envelope", key: true },
  { at: "14:30", title: "Checkpoint 2", desc: "A volunteer may check how the curveball is going" },
  { at: "15:15", title: "Build ends", desc: "Code freeze; submissions close at the deadline", key: true },
  { at: "15:15", end: "16:00", title: "Round 1 judging", desc: "Judges should come round to each table for a short demo" },
  { at: "16:00", end: "16:40", title: "Finals", desc: "The top teams may present on stage" },
  { at: "16:40", end: "17:00", title: "Closing", desc: "Results, prizes, photographs" },
];

export const RULES = [
  "All work starts after the draw. No pre-written project code or reused past projects.",
  "Use your drawn dataset meaningfully and design for your drawn user. Follow your format.",
  "Include at least one real AI component (LLM, ML, vision or speech model).",
  "AI coding assistants are allowed, but you must be able to explain everything you built.",
  "The curveball is mandatory. Ignoring it costs you in judging.",
  "Software only. No sharing code with or getting help from other teams.",
  "Submit on this site before the deadline (3:15 PM unless we announce otherwise). Late submissions may not be judged.",
];

export const JUDGING = [
  { name: "User fit", pts: 25, q: "Does it truly solve a need for the drawn user?" },
  { name: "Use of the dataset", pts: 20, q: "Is the data central, not a token add-on?" },
  { name: "AI integration", pts: 20, q: "Is AI doing real, useful work?" },
  { name: "Curveball handling", pts: 15, q: "How well was the curveball absorbed?" },
  { name: "Working demo", pts: 10, q: "Does it run, live, without breaking?" },
  { name: "Presentation", pts: 10, q: "Is it explained clearly and confidently?" },
];

/** "13:30" on event day -> Date (IST). */
export const eventTime = (hhmm: string) => new Date(`2026-12-16T${hhmm}:00+05:30`);
