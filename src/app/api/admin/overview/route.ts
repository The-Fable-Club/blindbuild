import { handle, requireAdmin } from "@/lib/api";
import { adminOverview } from "@/lib/game";

export async function GET() {
  return handle(async () => {
    const s = await requireAdmin();
    return { ...(await adminOverview()), username: s.username };
  });
}
