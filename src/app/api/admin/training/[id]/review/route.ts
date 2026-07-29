import { prisma } from "@/lib/db";
import { audit, withPermission } from "@/lib/rbac";
import { notFound, parseBody } from "@/lib/http";
import { trainingReviewSchema } from "@/lib/admin/schemas";
import { deriveEntries } from "@/lib/training/extract";
import { invalidateKnowledgeCache } from "@/lib/ai/knowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Approve or reject a training document.
 *
 * Approval is what "retrains" the assistant: candidate entries derived from
 * the document are written into the knowledge base and the retrieval cache is
 * dropped, so the very next answer is grounded in the new material. Entries
 * are created inactive-safe — they are active but tagged with the source
 * document, so an editor can review and refine the wording afterwards, and a
 * rejection can remove exactly what that document contributed.
 */
export const POST = withPermission<[Ctx]>("training.approve", async (req, session, ctx) => {
  const { id } = await ctx.params;
  const { data, error } = await parseBody(req, trainingReviewSchema);
  if (error) return error;

  const doc = await prisma.trainingDocument.findUnique({ where: { id } });
  if (!doc) return notFound("Training document not found.");

  // --- Rejection ------------------------------------------------------------
  if (data.action === "reject") {
    const removed = await prisma.knowledgeEntry.deleteMany({ where: { sourceDocId: id } });
    const updated = await prisma.trainingDocument.update({
      where: { id },
      data: {
        status: "REJECTED",
        notes: data.notes ?? doc.notes,
        approvedBy: session.sub,
        approvedAt: new Date(),
        entriesCreated: 0,
      },
    });

    if (removed.count) invalidateKnowledgeCache();

    await audit({
      action: "training.reject",
      entity: "TrainingDocument",
      entityId: id,
      metadata: { entriesRemoved: removed.count, by: session.name },
      userId: session.sub,
    });

    return Response.json({ document: updated, entriesRemoved: removed.count });
  }

  // --- Approval -------------------------------------------------------------
  if (!doc.extractedText) {
    return Response.json(
      {
        error:
          "No text could be extracted from this document, so there is nothing to add to the knowledge base. Upload a text-based version, or add the entries manually under Knowledge Base.",
      },
      { status: 422 }
    );
  }

  const derived = deriveEntries(doc.extractedText);
  if (!derived.length) {
    return Response.json(
      {
        error:
          "No question-and-answer content could be identified in this document. Add the entries manually under Knowledge Base.",
      },
      { status: 422 }
    );
  }

  const category = doc.category;
  const slugBase = slugify(doc.title) || "training";

  let created = 0;
  for (const [index, entry] of derived.entries()) {
    const slug = `${slugBase}-${index + 1}`.slice(0, 78);
    await prisma.knowledgeEntry.upsert({
      where: { slug },
      update: {
        category,
        question: entry.question.slice(0, 500),
        answer: entry.answer.slice(0, 8000),
        keywords: entry.keywords,
        language: doc.language,
        sourceDocId: doc.id,
      },
      create: {
        slug,
        category,
        question: entry.question.slice(0, 500),
        answer: entry.answer.slice(0, 8000),
        keywords: entry.keywords,
        language: doc.language,
        sourceDocId: doc.id,
        sortOrder: 500 + index,
      },
    });
    created += 1;
  }

  const updated = await prisma.trainingDocument.update({
    where: { id },
    data: {
      status: "PROCESSED",
      notes: data.notes ?? doc.notes,
      approvedBy: session.sub,
      approvedAt: new Date(),
      processedAt: new Date(),
      entriesCreated: created,
    },
  });

  // Retrain: the assistant reads the knowledge base through a short-lived
  // cache, so dropping it makes the new material effective immediately.
  invalidateKnowledgeCache();

  await audit({
    action: "training.approve",
    entity: "TrainingDocument",
    entityId: id,
    metadata: { entriesCreated: created, category, by: session.name },
    userId: session.sub,
  });

  return Response.json({ document: updated, entriesCreated: created, category });
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
