// Event facts shown on the site (from the organiser's documentation).
export const EVENT = {
  date: "20 December 2026",
  dateShort: "Sun, 20 Dec",
  closedDate: "20 December 2026",
  time: "9:00 AM – 6:00 PM+",
  venue: "Online",
  drawAt: "2026-12-20T09:00:00+05:30",
  teamSize: "1–3 members",
};

export type ResultMember = {
  name?: string;
  github: string;
};

export type TeamResult = {
  rank: "Winner" | "Runner-up";
  team: string;
  project: string;
  repoUrl: string;
  members: ResultMember[];
};

export const RESULTS: {
  winners: TeamResult[];
  specialMentions: ResultMember[];
} = {
  winners: [
    {
      rank: "Winner",
      team: "Raptors",
      project: "LedgerMum",
      repoUrl: "https://github.com/sherwinmoses01/LedgerMum",
      members: [
        { name: "Sherwin", github: "sherwinmoses01" },
        { name: "Nandini", github: "nandinis0824-cse" },
        { name: "Bhavana", github: "bhavana2504-cse" },
      ],
    },
    {
      rank: "Runner-up",
      team: "Genesis",
      project: "Cross-Check",
      repoUrl: "https://github.com/ZakkamYashraj/Cross-Check",
      members: [{ name: "Yashraj Zakkam", github: "ZakkamYashraj" }],
    },
  ],
  specialMentions: [
    { github: "diya-190808" },
    { github: "shubhusden" },
  ],
};

// From the participant guide. Descriptions hedge: times can move on the day.
export const TIMELINE: { at: string; end?: string; title: string; desc: string; key?: boolean }[] = [
  { at: "09:00", end: "09:30", title: "Starting, teams login", desc: "30 min", key: true },
  { at: "09:30", end: "12:30", title: "Build Session #1", desc: "3 hours", key: true },
  { at: "12:30", title: "Round 1: GitHub submission", desc: "Deadline" },
  { at: "12:45", title: "Snowball twist revealed", desc: "Adapt without starting over", key: true },
  { at: "12:45", end: "15:30", title: "Build Session #2", desc: "2 hr 45 min", key: true },
  { at: "16:00", end: "17:00", title: "Round 2: final evaluations", desc: "One-to-one judging", key: true },
  { at: "18:00", title: "Results announced", desc: "Expected after 6 PM · Winners and prizes" },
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
  "Try to use ElevenLabs or CodeCrafters in your project where it fits. It is encouraged, not required.",
  "No sharing code or getting help from other teams. Plagiarism or misuse of the dataset means disqualification.",
  "Organisers' decisions are final.",
];

export type JudgingRound = { title: string; when: string; intro: string; items: { name: string; pts: number; q: string }[] };
export const JUDGING: JudgingRound[] = [
  {
    title: "Round 1 evaluation",
    when: "around 12:30 PM · 30% weightage",
    intro: "Judges review your Round 1 GitHub submission and design plan before the twist.",
    items: [
      { name: "Project clarity & flow", pts: 30, q: "What the product does, how the user gets value, and how dataset and format fit." },
      { name: "Existing work & gap", pts: 20, q: "What tools already exist for this user or data, and where they fall short." },
      { name: "Novelty", pts: 30, q: "What is new or unique compared to existing work?" },
      { name: "Combo integration", pts: 20, q: "Solving the hardest challenge in combining dataset, user and format." },
    ],
  },
  {
    title: "Final evaluation",
    when: "4:00 – 5:00 PM · 70% weightage",
    intro: "One-to-one demo of your finished product, including how it handles the twist and your repo quality.",
    items: [
      { name: "Twist handling", pts: 20, q: "Is the twist part of the design and decision-making, not a patch?" },
      { name: "Product & user value", pts: 15, q: "Clear pitch, working experience, and real value for the drawn user." },
      { name: "Dataset use & insight", pts: 15, q: "Tables, columns, computations, and a real insight from the data." },
      { name: "GitHub docs & hygiene", pts: 15, q: "Clean README, regular commits, branches, structure, and reproducibility." },
      { name: "Novelty & evolution", pts: 10, q: "What makes it different and how it evolved since Round 1?" },
      { name: "Format fit", pts: 10, q: "Why the assigned format is the right delivery for your user." },
      { name: "Technical & AI approach", pts: 10, q: "Solid stack, architecture, and AI/ML doing real, useful work." },
      { name: "Limitations & next steps", pts: 5, q: "Honest look at gaps, data limits, and what comes next." },
    ],
  },
];
export const JUDGING_TIES = "Ties are broken by User fit, then Twist handling.";

export const REPO_HYGIENE = {
  title: "GitHub documentation and hygiene",
  subtitle: "15 marks of the final round",
  items: [
    { name: "README quality", pts: 5, detail: "Project name and one-line pitch, problem and user, screenshots, features, tech stack, setup and run steps that work, dataset credit and licence, team members." },
    { name: "Twist and format documented", pts: 2, detail: "A section saying how the twist and format shaped the design." },
    { name: "Commit history", pts: 3, detail: "Regular commits from all members, clear messages (e.g. feat: add venue filter), no giant “final commit” dump." },
    { name: "Branches", pts: 2, detail: "Sensible branch names (feature/..., fix/...), no leftover junk branches, a clean main." },
    { name: "Repo structure", pts: 2, detail: "Logical folders, no committed secrets or node_modules, a .gitignore, and a licence file." },
    { name: "Reproducibility & links", pts: 1, detail: "Public GitHub link and deployment link (if any) work, and a fresh clone runs in 10 minutes or less." },
  ],
  checklist: [
    "Can a judge run it from the README alone?",
    "Does every member have commits?",
    "Are there any API keys in the code?",
    "Do all links open?",
    "Is the dataset credited with its licence?",
  ],
  penalties: [
    { label: "Secrets or API keys in the repo", pts: "-3" },
    { label: "A single commit or a commit made after the deadline", pts: "-3" },
    { label: "Broken or missing links", pts: "-1 each" },
  ],
};

/** "13:30" on event day -> Date (IST). */
export const eventTime = (hhmm: string) => new Date(`2026-12-20T${hhmm}:00+05:30`);
