// Event facts shown on the site (from the organiser's documentation).
export const EVENT = {
  date: "20 December 2026",
  dateShort: "Sun, 20 Dec",
  time: "9:00 AM – 5:00 PM",
  venue: "Online",
  drawAt: "2026-12-20T09:00:00+05:30",
  teamSize: "1–3 members",
};

// From the participant guide. Descriptions hedge: times can move on the day.
export const TIMELINE: { at: string; end?: string; title: string; desc: string; key?: boolean }[] = [
  { at: "09:00", end: "09:30", title: "Starting, teams login", desc: "30 min", key: true },
  { at: "09:30", end: "12:00", title: "Build Session #1", desc: "2 hr 30 min", key: true },
  { at: "12:00", title: "Round 1: GitHub submission", desc: "Deadline" },
  { at: "12:30", title: "Snowball twist revealed", desc: "Adapt without starting over", key: true },
  { at: "12:30", end: "15:30", title: "Build Session #2", desc: "3 hours", key: true },
  { at: "15:30", end: "16:30", title: "Round 2: final evaluations", desc: "One-to-one judging", key: true },
  { at: "17:00", title: "Results announced", desc: "Winners and prizes" },
];

export const RULES = [
  "Start building only after the spin. Pre-written project code or reused past projects are not allowed.",
  "Open-source libraries, public APIs and starter boilerplate are allowed.",
  "Your product must meaningfully use the drawn dataset, be designed for the drawn user, and follow the drawn format.",
  "It must include at least one real AI component (LLM, ML model, vision or speech model, etc.).",
  "You must handle the Snowball twist. Ignoring it will be penalised.",
  "AI coding assistants are allowed, but you must be able to explain everything you built.",
  "Use your own laptop, API keys and a stable internet connection.",
  "Spin from one device per team. If two teammates spin at the same moment, the second spin counts as your respin and locks the brief.",
  "Try to use ElevenLabs or CodeCrafters in your project where it fits. It is encouraged, not required, and ElevenLabs has a prize for the best project built with it.",
  "No sharing code or getting help from other teams. Plagiarism or misuse of the dataset means disqualification.",
  "Organisers' decisions are final.",
];

export type JudgingRound = { title: string; when: string; intro: string; items: { name: string; pts: number; q: string }[] };
export const JUDGING: JudgingRound[] = [
  {
    title: "Round 1 evaluation",
    when: "around 12:00 PM",
    intro: "Judges review what you have built on your brief so far, before the twist. Show your idea, your data and a working prototype.",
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
export const eventTime = (hhmm: string) => new Date(`2026-12-20T${hhmm}:00+05:30`);
