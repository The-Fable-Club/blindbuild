import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: pages bounce to /login when there is no session cookie.
// The real checks happen in the API routes.
export function proxy(req: NextRequest) {
  if (!req.cookies.has("bb_session")) return NextResponse.redirect(new URL("/login", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/spin", "/brief", "/admin/:path*", "/stage"] };
