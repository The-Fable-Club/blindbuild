// Types shared with client components (no server imports).
export type Brief = {
  dataset: { name: string; desc: string; url: string | null };
  user: { name: string; desc: string };
  mission: { name: string; desc: string };
};

export type TeamView = {
  team: {
    id: string;
    name: string;
    members: string[];
    isTest: boolean;
    rulesAccepted: boolean;
    tries: number;
    locked: boolean;
    curveballReleased: boolean;
    curveballRevealed: boolean;
  };
  brief: Brief | null;
  curveball: { name: string; desc: string } | null;
  submission: { repoUrl: string; demoUrl: string; note: string; submittedAt: string | null; updatedAt: string | null } | null;
  state: { drawOpen: boolean; drawClosed: boolean; buildStartedAt: string | null; buildHours: number };
  deadline: string;
  now: string;
  viewingAsAdmin: boolean;
};
