import { z } from "zod";
import { handle, requireAdmin } from "@/lib/api";
import { addTeam, extendDeadline, releaseCurveballs, removeAdmin, resetPassword, resetTeam, setAdmin, setDeadline, setDraw, spin, updateCombo } from "@/lib/game";

const ComboFields = z.object({
  dataset: z.string().trim().min(1),
  dataset_desc: z.string().trim(),
  dataset_url: z.string().trim().nullable(),
  target_user: z.string().trim().min(1),
  user_desc: z.string().trim(),
  mission: z.string().trim().min(1),
  mission_desc: z.string().trim(),
  curveball: z.string().trim().min(1),
  curveball_desc: z.string().trim(),
});

const Action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("draw"), mode: z.enum(["open", "pause", "close", "reopen"]) }),
  z.object({ action: z.literal("release"), teams: z.union([z.literal("all"), z.array(z.string()).min(1)]) }),
  z.object({ action: z.literal("spinFor"), teamId: z.string() }),
  z.object({ action: z.literal("reset"), teamId: z.string() }),
  z.object({ action: z.literal("extend"), teamId: z.string(), minutes: z.number().int().min(1).max(180) }),
  z.object({ action: z.literal("deadline"), when: z.iso.datetime({ offset: true }), round: z.enum(["r1", "final"]).optional() }),
  z.object({ action: z.literal("addTeam"), id: z.string().trim().min(1).max(20), name: z.string().trim().min(1).max(60), members: z.array(z.string().trim().min(1)).max(3), isTest: z.boolean().optional() }),
  z.object({ action: z.literal("resetPassword"), teamId: z.string() }),
  z.object({ action: z.literal("combo"), id: z.number().int(), combo: ComboFields }),
  z.object({ action: z.literal("setAdmin"), username: z.string().trim().min(2).max(40), password: z.string().min(4).max(100) }),
  z.object({ action: z.literal("removeAdmin"), username: z.string().trim().min(1) }),
]);

export async function POST(req: Request) {
  return handle(async () => {
    await requireAdmin();
    const a = Action.parse(await req.json());
    switch (a.action) {
      case "setAdmin":
        return setAdmin(a.username, a.password);
      case "removeAdmin":
        return removeAdmin(a.username);
      case "draw":
        return setDraw(a.mode);
      case "release":
        return { released: await releaseCurveballs(a.teams) };
      case "spinFor":
        return spin(a.teamId, { byAdmin: true });
      case "reset":
        return resetTeam(a.teamId);
      case "extend":
        return extendDeadline(a.teamId, a.minutes);
      case "deadline":
        return setDeadline(a.when, a.round);
      case "addTeam":
        return addTeam(a);
      case "resetPassword":
        return { password: await resetPassword(a.teamId) };
      case "combo":
        return updateCombo(a.id, a.combo);
    }
  });
}
