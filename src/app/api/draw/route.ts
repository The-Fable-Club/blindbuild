import { NextResponse } from "next/server";
import { getDrawState } from "@/lib/game";

// Public on purpose: two booleans ("is the draw open?") that every waiting
// laptop asks for. The CDN keeps the answer for a few seconds, so 60+ teams
// waiting at 9:00 cost the database about one read per few seconds, not one
// each. Nothing here depends on who is asking (no cookies read, none set).
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await getDrawState(), {
      headers: { "Cache-Control": "public, max-age=0, s-maxage=4, stale-while-revalidate=6" },
    });
  } catch (e) {
    console.error(e);
    // Never cache a failure; the page just asks again.
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
