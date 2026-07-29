import { prisma } from "@/lib/db";
import { audit, withPermission } from "@/lib/rbac";
import { notFound } from "@/lib/http";
import { deriveEntries } from "@/lib/training/extract";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Full document with a preview of the knowledge entries approval would create,
 * so a reviewer sees the effect before committing to it.
 */
export const GET = withPermission<[Ctx]>("training.upload", async (_req, _s, ctx) => {
  const { id } = await ctx.params;

  const doc = await prisma.trainingDocument.findUnique({
    where: { id },
    include: {
      uploader: { select: { id: true, name: true } },
      knowledgeEntries: { select: { id: true, slug: true, question: true } },
    },
  });
  if (!doc) return notFound("Training document not found.");

  const preview = doc.extractedText ? deriveEntries(doc.extractedText) : [];

  return Response.json({
    document: { ...doc, extractedText: doc.extractedText?.slice(0, 20_000) ?? null },
    preview,
    previewCount: preview.length,
  });
});

export const DELETE = withPermission<[Ctx]>("training.approve", async (_req, session, ctx) => {
  const { id } = await ctx.params;
  const doc = await prisma.trainingDocument.findUnique({ where: { id }, select: { id: true } });
  if (!doc) return notFound("Training document not found.");

  await prisma.trainingDocument.delete({ where: { id } });

  await audit({
    action: "training.delete",
    entity: "TrainingDocument",
    entityId: id,
    metadata: { by: session.name },
    userId: session.sub,
  });

  return Response.json({ ok: true });
});
