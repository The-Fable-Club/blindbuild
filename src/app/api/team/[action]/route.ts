import { z } from "zod";
import { actingTeam, handle } from "@/lib/api";
import { acceptRules, GameError, keep, revealCurveball, spin, submit } from "@/lib/game";

const Submission = z.object({
  repoUrl: z.url({ message: "Add your GitHub repository link." }).max(300).refine((u) => /^https:\/\/(www\.)?github\.com\//i.test(u), "The repository link must be a github.com link."),
  demoUrl: z.url({ message: "Add a live link or a screen-recording link." }).max(300),
  note: z.string().trim().min(10, "Write a short note about your product.").refine((n) => n.split(/\s+/).filter(Boolean).length <= 100, "Keep the note under 100 words."),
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
      case "submit":
        return submit(teamId, Submission.parse(await req.json()));
      default:
        throw new GameError("Unknown action", 404);
    }
  });
}
