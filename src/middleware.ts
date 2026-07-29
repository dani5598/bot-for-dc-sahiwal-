import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession, isAdminRole } from "@/lib/auth";

/**
 * Edge middleware guarding the administration console.
 *
 * The session cookie is a JWT verified with `jose`, which runs on the Edge
 * runtime. Per-action permission checks still happen inside each API route —
 * this only keeps signed-out and citizen accounts out of /admin entirely.
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;

  if (!session || !isAdminRole(session.role)) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  // Surface identity to server components without a second cookie read.
  const res = NextResponse.next();
  res.headers.set("x-dcs-user", session.sub);
  res.headers.set("x-dcs-role", session.role);
  return res;
}

export const config = {
  matcher: ["/admin/:path*"],
};
