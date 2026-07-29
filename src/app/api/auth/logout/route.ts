import { clearSessionCookie } from "@/lib/auth";
import { audit, getSession } from "@/lib/rbac";

export const runtime = "nodejs";

export async function POST() {
  const session = await getSession();
  if (session) {
    await audit({ action: "auth.logout", entity: "User", entityId: session.sub, userId: session.sub });
  }
  const res = Response.json({ ok: true });
  res.headers.append("Set-Cookie", clearSessionCookie());
  return res;
}
