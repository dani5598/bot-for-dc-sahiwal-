import { prisma } from "@/lib/db";
import { withPermission } from "@/lib/rbac";
import { notFound } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** Full transcript for one conversation. */
export const GET = withPermission<[Ctx]>("conversations.read", async (_req, _session, ctx) => {
  const { id } = await ctx.params;

  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
      tickets: { select: { reference: true, status: true, subject: true } },
      user: { select: { id: true, name: true, email: true } },
    },
  });

  if (!conversation) return notFound("Conversation not found.");
  return Response.json(conversation);
});
