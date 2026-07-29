import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public notices, press releases and emergency alerts.
 *
 * Only announcements that are published, not archived, past their scheduled
 * time and not expired are returned. Pinned notices sort first.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const type = url.searchParams.get("type") ?? undefined;
  const take = Math.min(Number(url.searchParams.get("take") ?? 20) || 20, 50);
  const now = new Date();

  try {
    const announcements = await prisma.announcement.findMany({
      where: {
        isPublished: true,
        isArchived: false,
        OR: [{ scheduledAt: null }, { scheduledAt: { lte: now } }],
        AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }],
        ...(type ? { type: type as never } : {}),
      },
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
      take,
    });
    return Response.json({ announcements });
  } catch (e) {
    console.warn("[announcements] database unavailable:", (e as Error)?.message);
    return Response.json({ announcements: [] });
  }
}
