import { z } from "zod";
import { handle } from "@/lib/api";
import { checkAdminLogin, checkTeamLogin, GameError } from "@/lib/game";
import { setSession } from "@/lib/session";

const Body = z.object({ kind: z.enum(["team", "admin"]), id: z.string().min(1).max(64), password: z.string().min(1).max(128) });

export async function POST(req: Request) {
  return handle(async () => {
    const b = Body.parse(await req.json());
    if (b.kind === "team") {
      const teamId = await checkTeamLogin(b.id, b.password);
      if (!teamId) throw new GameError("That Team ID and password don't match.", 401);
      await setSession({ role: "team", teamId });
      return { role: "team", next: "/spin" };
    }
    const username = await checkAdminLogin(b.id, b.password);
    if (!username) throw new GameError("Wrong admin username or password.", 401);
    await setSession({ role: "admin", username });
    return { role: "admin", next: "/admin" };
  });
}
