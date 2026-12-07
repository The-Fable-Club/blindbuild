import { handle, requireAdmin } from "@/lib/api";
import { stageView } from "@/lib/game";

export async function GET() {
  return handle(async () => {
    await requireAdmin();
    return stageView();
  });
}
