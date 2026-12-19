import { z } from "zod";
import { actingTeam, handle } from "@/lib/api";
import { acceptRules, GameError, keep, revealCurveball, spin, submitRound1, submitRound2 } from "@/lib/game";

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const textAnswer = (label: string, maxWords: number) =>
  z.string().trim().min(10, `${label}: write a bit more (at least 10 characters).`).refine((n) => wordCount(n) <= maxWords, `${label}: keep within ${maxWords} words.`);

const repoUrl = z.url({ message: "Add your GitHub repository link." }).max(300).refine((u) => /^https:\/\/(www\.)?github\.com\//i.test(u), "The repository link must be a github.com link.");

// "@asha, github.com/ravi07 dev-3" -> "asha, ravi07, dev-3"
const githubUsernames = z
  .string()
  .transform((s) =>
    s
      .split(/[\s,;]+/)
      .map((u) => u.replace(/^@/, "").replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/\/.*$/, ""))
      .filter(Boolean),
  )
  .refine((l) => l.length >= 1 && l.length <= 3, "Add the GitHub username of every team member (1 to 3).")
  .refine((l) => l.every((u) => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(u)), "That doesn't look like a GitHub username.")
  .transform((l) => l.join(", "));

const Round1 = z.object({
  repoUrl,
  githubUsernames,
  projectTitle: z.string().trim().min(3, "Add your project title and one-line pitch.").max(200, "Keep the project title and pitch under 200 characters."),
  concept: textAnswer("What you're building", 150),
  novelty: textAnswer("What exists & what's new", 120),
  challenge: textAnswer("Hardest challenge", 100),
});

const Round2 = z.object({
  repoUrl,
  demoUrl: z.union([z.literal(""), z.url({ message: "Deployment link must be a valid URL." }).max(300)]).default(""),
  githubUsernames,
  twist: textAnswer("Twist & changes since Round 1", 150),
  dataFormat: textAnswer("Data & format in practice", 150),
  tech: textAnswer("Tech & AI approach", 120),
  limits: textAnswer("What's rough & what's next", 80),
});

export async function POST(req: Request, ctx: RouteContext<"/api/team/[action]">) {
  return handle(async () => {
    const { action } = await ctx.params;
    const { teamId } = await actingTeam();
    switch (action) {
      case "rules":
        return acceptRules(teamId);
      case "spin":
        return spin(teamId);
      case "keep":
        return keep(teamId);
      case "curveball":
        return revealCurveball(teamId);
      case "submit-r1":
        return submitRound1(teamId, Round1.parse(await req.json()));
      case "submit":
      case "submit-r2":
        return submitRound2(teamId, Round2.parse(await req.json()));
      default:
        throw new GameError("Unknown action", 404);
    }
  });
}
