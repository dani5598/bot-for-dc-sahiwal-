import { prisma } from "@/lib/db";
import { withPermission } from "@/lib/rbac";
import { pagination } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Conversation logs across the web and WhatsApp channels. */
export const GET = withPermission("conversations.read", async (req) => {
  const url = new URL(req.url);
  const { take, skip } = pagination(url);
  const channel = url.searchParams.get("channel");
  const language = url.searchParams.get("language");
  const q = url.searchParams.get("q");

  const where = {
    ...(channel ? { channel } : {}),
    ...(language ? { language: language.toUpperCase() as never } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" as const } },
            { title: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.conversation.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take,
      skip,
      select: {
        id: true,
        reference: true,
        title: true,
        channel: true,
        language: true,
        createdAt: true,
        updatedAt: true,
        user: { select: { id: true, name: true } },
        _count: { select: { messages: true } },
      },
    }),
    prisma.conversation.count({ where }),
  ]);

  return Response.json({ items, total, take, skip });
});
