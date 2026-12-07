import { actingTeam, handle } from "@/lib/api";
import { getTeamView } from "@/lib/game";

export async function GET() {
  return handle(async () => {
    const { teamId, admin } = await actingTeam();
    return { ...(await getTeamView(teamId)), viewingAsAdmin: admin };
  });
}
