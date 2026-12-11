// Event facts shown on the site (from the organiser's documentation).
export const EVENT = {
  date: "16 December 2026",
  dateShort: "Wed, 16 Dec",
  time: "9:00 AM – 4:30 PM",
  venue: "AB3 – 401",
  drawAt: "2026-12-16T08:45:00+05:30",
  teamSize: "1–3 members",
};

// From the participant guide. Descriptions hedge: times can move on the day.
export const TIMELINE: { at: string; end?: string; title: string; desc: string; key?: boolean }[] = [
  { at: "08:45", end: "09:00", title: "Registration and the spin", desc: "Check in, a quick introduction, then every team spins", key: true },
  { at: "09:00", end: "12:00", title: "Build Round 1", desc: "About three hours on your drawn brief", key: true },
  { at: "12:00", end: "12:40", title: "Round 1 evaluation", desc: "Judges should come round to see your idea and prototype" },
  { at: "12:40", end: "13:20", title: "Build Round 2: the Snowball twist", desc: "Your twist may arrive around now; keep an eye on your envelope", key: true },
  { at: "13:20", end: "14:00", title: "Lunch break", desc: "Eat, then back to building" },
  { at: "14:00", end: "15:30", title: "Build Round 2 (continued)", desc: "Fold the twist in, finish and submit before the deadline" },
  { at: "15:30", end: "16:10", title: "Final evaluation", desc: "Demo your product and answer the judges' questions", key: true },
  { at: "16:10", end: "16:30", title: "Results and prizes", desc: "Results, prizes and the wrap-up" },
];

export const RULES = [
  "Start building only after the spin. Pre-written project code or reused past projects are not allowed.",
  "Open-source libraries, public APIs and starter boilerplate are allowed.",
  "Your product must meaningfully use the drawn dataset, be designed for the drawn user, and follow the drawn format.",
  "It must include at least one real AI component (LLM, ML model, vision or speech model, etc.).",
  "You must handle the Snowball twist. Ignoring it will be penalised.",
  "AI coding assistants are allowed, but you must be able to explain everything you built.",
  "Bring your own laptop, charger and API keys. Wi-Fi and power points are provided.",
  "No sharing code or getting help from other teams. Plagiarism or misuse of the dataset means disqualification.",
  "Organisers' decisions are final.",
];

export type JudgingRound = { title: string; when: string; intro: string; items: { name: string; pts: number; q: string }[] };
export const JUDGING: JudgingRound[] = [
  {
    title: "Round 1 evaluation",
    when: "around 12:00 PM",
    intro: "Judges come to your table to see what you have built on your brief so far, before the twist. Show your idea, your data and a working prototype.",
    items: [
      { name: "User fit", pts: 25, q: "Does the idea truly solve a need for the drawn user?" },
      { name: "Use of the dataset", pts: 20, q: "Is the data central, not a token add-on?" },
      { name: "AI integration", pts: 20, q: "Is AI doing real, useful work?" },
      { name: "Progress", pts: 15, q: "Is there a working prototype and a clear plan for the rest?" },
      { name: "Format fit", pts: 10, q: "Does the product suit the drawn format?" },
      { name: "Idea clarity", pts: 10, q: "Can you explain what you are building and why?" },
    ],
  },
  {
    title: "Final evaluation",
    when: "around 3:30 PM",
    intro: "Demo your finished product, including how it handles the twist, then answer the judges' questions. Slides are optional; show the working product.",
    items: [
      { name: "User fit", pts: 25, q: "Would the drawn user actually use this?" },
      { name: "Data and AI", pts: 20, q: "Are the data and AI central to the value?" },
      { name: "Twist handling", pts: 20, q: "Is the twist part of the design, not a patch?" },
      { name: "Working demo", pts: 15, q: "Does it run live without breaking?" },
      { name: "Creativity and impact", pts: 10, q: "Is the idea fresh and meaningful?" },
      { name: "Presentation and Q&A", pts: 10, q: "Clear, confident, and can you explain your build?" },
    ],
  },
];
export const JUDGING_TIES = "Ties are broken by User fit, then Twist handling.";

/** "13:30" on event day -> Date (IST). */
export const eventTime = (hhmm: string) => new Date(`2026-12-16T${hhmm}:00+05:30`);
