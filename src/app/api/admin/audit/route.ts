import { prisma } from "@/lib/db";
import { withPermission } from "@/lib/rbac";
import { pagination } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Audit trail of administrative actions. Read-only by design. */
export const GET = withPermission("audit.read", async (req) => {
  const url = new URL(req.url);
  const { take, skip } = pagination(url, 50);
  const action = url.searchParams.get("action");
  const entity = url.searchParams.get("entity");

  const where = {
    ...(action ? { action: { contains: action, mode: "insensitive" as const } } : {}),
    ...(entity ? { entity } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: { user: { select: { id: true, name: true, role: true } } },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return Response.json({ items, total, take, skip });
});
