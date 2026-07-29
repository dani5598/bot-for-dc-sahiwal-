import { prisma } from "@/lib/db";
import { getSession, permissionsFor } from "@/lib/rbac";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Current session, used by the admin shell and the login redirect. */
export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ user: null }, { status: 200 });

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { id: true, name: true, email: true, role: true, language: true, isActive: true },
    });
    if (!user || !user.isActive) return Response.json({ user: null }, { status: 200 });

    return Response.json({
      user: { ...user, permissions: permissionsFor(user.role) },
    });
  } catch {
    // Database unavailable — fall back to the signed token's claims.
    return Response.json({
      user: {
        id: session.sub,
        name: session.name,
        role: session.role,
        permissions: permissionsFor(session.role),
      },
    });
  }
}
