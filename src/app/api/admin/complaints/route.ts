import { prisma } from "@/lib/db";
import { withPermission } from "@/lib/rbac";
import { pagination } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Complaint queue for the Complaint Cell. */
export const GET = withPermission("complaints.manage", async (req) => {
  const url = new URL(req.url);
  const { take, skip } = pagination(url);
  const status = url.searchParams.get("status");
  const category = url.searchParams.get("category");
  const q = url.searchParams.get("q");

  const where = {
    ...(status ? { status: status as never } : {}),
    ...(category ? { category: category as never } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" as const } },
            { description: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total, byStatus] = await Promise.all([
    prisma.complaint.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: { user: { select: { id: true, name: true, phone: true } } },
    }),
    prisma.complaint.count({ where }),
    prisma.complaint.groupBy({ by: ["status"], _count: { status: true } }),
  ]);

  return Response.json({
    items,
    total,
    take,
    skip,
    summary: byStatus.map((s) => ({ status: s.status, count: s._count.status })),
  });
});
