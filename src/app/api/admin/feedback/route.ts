import { prisma } from "@/lib/db";
import { withPermission } from "@/lib/rbac";
import { pagination } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Citizen feedback with a rating distribution summary. */
export const GET = withPermission("analytics.read", async (req) => {
  const url = new URL(req.url);
  const { take, skip } = pagination(url);
  const rating = url.searchParams.get("rating");
  const where = rating ? { rating: Number(rating) } : {};

  const [items, total, distribution, aggregate] = await Promise.all([
    prisma.feedback.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: { user: { select: { id: true, name: true } } },
    }),
    prisma.feedback.count({ where }),
    prisma.feedback.groupBy({ by: ["rating"], _count: { rating: true } }),
    prisma.feedback.aggregate({ _avg: { rating: true }, _count: { rating: true } }),
  ]);

  return Response.json({
    items,
    total,
    take,
    skip,
    summary: {
      average: Number((aggregate._avg.rating ?? 0).toFixed(2)),
      responses: aggregate._count.rating,
      distribution: [1, 2, 3, 4, 5].map((r) => ({
        rating: r,
        count: distribution.find((d) => d.rating === r)?._count.rating ?? 0,
      })),
    },
  });
});
