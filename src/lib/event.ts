// Event facts shown on the site (from the organiser's documentation).
export const EVENT = {
  date: "16 December 2026",
  dateShort: "Wed, 16 Dec",
  time: "8:45 AM – 4:30 PM",
  venue: "AB3 – 401",
  drawAt: "2026-12-16T08:45:00+05:30",
};

/** When the build clock starts (IST, event day). */
export const BUILD_START_AT = "09:00";
/** From when /brief polls faster for the Snowball twist (IST, event day). */
export const TWIST_WATCH_FROM = "12:30";

export const TIMELINE: { at: string; end?: string; title: string; desc: string; key?: boolean }[] = [
  { at: "08:45", end: "09:00", title: "Registration and the spin", desc: "Check-in, introduction, then every team spins for its brief", key: true },
  { at: "09:00", end: "12:00", title: "Build Round 1", desc: "Three hours on your drawn brief", key: true },
  { at: "12:00", end: "12:40", title: "Round 1 evaluation", desc: "Judges visit your table: show your idea, your data and a working prototype" },
  { at: "12:40", end: "13:20", title: "The Snowball twist", desc: "Twists are released; open your envelope and adapt without starting over", key: true },
  { at: "13:20", end: "14:00", title: "Lunch", desc: "Forty minutes off" },
  { at: "14:00", end: "15:30", title: "Build Round 2 (continued)", desc: "Finish the product and the twist" },
  { at: "15:30", title: "Submissions close", desc: "Submit on this site by 3:30 PM sharp. Late submissions are not judged", key: true },
  { at: "15:30", end: "16:10", title: "Final evaluation", desc: "Demo the finished product, including the twist, then judges' questions" },
  { at: "16:10", end: "16:30", title: "Results", desc: "Results, prize distribution and conclusion" },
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

export type JudgingRound = { title: string; when: string; desc: string; items: { name: string; pts: number; q: string }[] };

export const JUDGING: JudgingRound[] = [
  {
    title: "Round 1 evaluation",
    when: "12:00 – 12:40 PM",
    desc: "Judges visit your table and review what you have built so far, before the twist.",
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
    when: "3:30 – 4:10 PM",
    desc: "Demo your finished product, including how it handles the twist, then answer judges' questions.",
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

/** "13:30" on event day -> Date (IST). */
export const eventTime = (hhmm: string) => new Date(`2026-12-16T${hhmm}:00+05:30`);
