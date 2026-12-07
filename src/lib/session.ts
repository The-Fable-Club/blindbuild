import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type Session = { role: "team"; teamId: string } | { role: "admin"; username: string };

const COOKIE = "bb_session";
const DEV_SECRET = "dev-only-secret-change-me-dev-only-secret";

function key() {
  const s = process.env.SESSION_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is not set");
  return new TextEncoder().encode(s || DEV_SECRET);
}

export async function setSession(s: Session) {
  const token = await new SignJWT({ ...s }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("2d").sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 48,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (payload.role === "team" && typeof payload.teamId === "string") return { role: "team", teamId: payload.teamId };
    if (payload.role === "admin" && typeof payload.username === "string") return { role: "admin", username: payload.username };
  } catch {}
  return null;
}
