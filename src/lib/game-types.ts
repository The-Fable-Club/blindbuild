// Types shared with client components (no server imports).
export type Brief = {
  dataset: { name: string; desc: string; url: string | null };
  user: { name: string; desc: string };
  mission: { name: string; desc: string };
};

export type SubmissionData = {
  repoUrl: string;
  demoUrl: string;
  note: string;
  githubUsernames: string;
  projectTitle: string;
  r1Concept: string;
  r1Novelty: string;
  r1Challenge: string;
  r1SubmittedAt: string | null;
  r1UpdatedAt: string | null;
  r2Twist: string;
  r2DataFormat: string;
  r2Tech: string;
  r2Limits: string;
  r2SubmittedAt: string | null;
  r2UpdatedAt: string | null;
  submittedAt: string | null;
  updatedAt: string | null;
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
  submission: SubmissionData | null;
  state: { drawOpen: boolean; drawClosed: boolean };
  round1Deadline: string;
  deadline: string;
  now: string;
  viewingAsAdmin: boolean;
};
