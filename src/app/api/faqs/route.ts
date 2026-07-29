import { prisma } from "@/lib/db";
import { KNOWLEDGE_BASE } from "@/data/knowledge-base";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public FAQ list.
 *
 * FAQs are knowledge-base entries flagged `isFaq`, so there is a single source
 * of truth: what staff publish as an FAQ is exactly what the assistant answers
 * from.
 */
export async function GET(req: Request) {
  const category = new URL(req.url).searchParams.get("category");

  try {
    const faqs = await prisma.knowledgeEntry.findMany({
      where: { isActive: true, isFaq: true, ...(category ? { category } : {}) },
      orderBy: [{ sortOrder: "asc" }, { question: "asc" }],
      select: {
        id: true,
        slug: true,
        category: true,
        question: true,
        answer: true,
        language: true,
      },
    });
    if (faqs.length) return Response.json({ faqs });
  } catch {
    // fall through
  }

  const fallback = KNOWLEDGE_BASE.filter((e) => !category || e.category === category)
    .slice(0, 20)
    .map((e) => ({
      id: e.id,
      slug: e.id,
      category: e.category,
      question: e.question,
      answer: e.answer,
      language: "EN" as const,
    }));
  return Response.json({ faqs: fallback, source: "bundled" });
}
