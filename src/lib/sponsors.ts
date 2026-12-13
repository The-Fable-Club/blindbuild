// Sponsors and what they give, as agreed with each of them. Logos are their
// official files, unaltered (public/sponsors/).

export const SPONSORS = [
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    url: "https://elevenlabs.io",
    logo: { onDark: "/sponsors/elevenlabs-white.svg", onLight: "/sponsors/elevenlabs-black.svg", ratio: 694 / 90 },
    blurb: "An AI voice and audio platform: lifelike speech, authorised voice cloning, dubbing into other languages and conversational voice agents.",
  },
  {
    id: "codecrafters",
    name: "CodeCrafters",
    url: "https://codecrafters.io",
    logo: { onDark: "/sponsors/codecrafters-white.svg", onLight: "/sponsors/codecrafters-dark.svg", ratio: 1280 / 164 },
    blurb: "Hands-on programming challenges where you build real tools like Redis and Git from scratch.",
  },
] as const;

export type Prize = { who: string; what: { sponsor: (typeof SPONSORS)[number]["id"]; text: string; value?: string }[]; note?: string };

export const PRIZES: Prize[] = [
  {
    who: "1st place",
    what: [
      { sponsor: "codecrafters", text: "2-year CodeCrafters VIP membership", value: "normally $360 a year" },
      { sponsor: "elevenlabs", text: "3 months of ElevenLabs Pro, 600k credits a month", value: "$297 value" },
    ],
    note: "For every member of the team.",
  },
  {
    who: "2nd place",
    what: [{ sponsor: "codecrafters", text: "1-year CodeCrafters VIP membership", value: "normally $360 a year" }],
    note: "For every member of the team.",
  },
  {
    who: "3rd place",
    what: [{ sponsor: "codecrafters", text: "6-month CodeCrafters VIP membership" }],
    note: "For every member of the team.",
  },
  {
    who: "Best project built with ElevenLabs",
    what: [{ sponsor: "elevenlabs", text: "3 months of ElevenLabs Scale, 1.8M credits a month", value: "$897 value" }],
    note: "For every member of the team.",
  },
  {
    who: "Everyone who takes part",
    what: [{ sponsor: "elevenlabs", text: "1 month of ElevenLabs Creator, 131k credits", value: "normally $22 a month" }],
  },
];

// ElevenLabs asks that every participant gets their hacker guide, and claims
// the free month through their Discord bot with the registration email.
export const ELEVENLABS = {
  hackerGuide: "https://docs.google.com/document/d/1mCh5MtOzBw0aJpurQVUmIVFfPMAHW3MjNemE-LNiMto/edit?usp=sharing",
  discord: "https://discord.com/invite/VnBvbbcdEC",
  video: "https://youtu.be/S143_JtCtV8",
};
