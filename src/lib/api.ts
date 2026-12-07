import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { GameError, getTestTeamId } from "./game";
import { getSession } from "./session";

export async function handle(fn: () => Promise<unknown>) {
  try {
    const data = await fn();
    return NextResponse.json(data ?? { ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof GameError) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e instanceof ZodError) return NextResponse.json({ error: e.issues[0]?.message ?? "Invalid input" }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Try again or call an organiser." }, { status: 500 });
  }
}

/** The team the caller acts as. Admins act as the test team ("view as team"). */
export async function actingTeam() {
  const s = await getSession();
  if (!s) throw new GameError("Please log in.", 401);
  if (s.role === "team") return { teamId: s.teamId, admin: false };
  return { teamId: await getTestTeamId(), admin: true };
}

export async function requireAdmin() {
  const s = await getSession();
  if (s?.role !== "admin") throw new GameError("Admins only.", 403);
  return s;
}
