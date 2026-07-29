import { KNOWLEDGE_BASE } from "@/data/knowledge-base";
import { prisma } from "@/lib/db";
import type { KnowledgeEntry } from "@/types";

/**
 * Knowledge retrieval for the assistant.
 *
 * Source of truth is the `KnowledgeEntry` table, which non-technical staff edit
 * through Admin → Knowledge Base. The bundled `src/data/knowledge-base.ts` acts
 * as the seed and as an offline fallback so the assistant still answers if the
 * database is unreachable.
 *
 * Retrieval is keyword-overlap scoring rather than embeddings: dependency-free,
 * deterministic, and adequate for a curated few-hundred-entry knowledge base.
 * The call sites are async so this can be swapped for vector search later
 * without touching them.
 */

const CACHE_TTL_MS = 60_000;

let cache: { entries: KnowledgeEntry[]; at: number } | null = null;

/** Invalidate the cache after an admin edits the knowledge base. */
export function invalidateKnowledgeCache(): void {
  cache = null;
}

async function loadEntries(): Promise<KnowledgeEntry[]> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.entries;

  try {
    const rows = await prisma.knowledgeEntry.findMany({
      where: { isActive: true },
      orderBy: { updatedAt: "desc" },
    });
    if (rows.length) {
      const entries: KnowledgeEntry[] = rows.map((r) => ({
        id: r.slug,
        category: r.category,
        question: r.question,
        answer: r.answer,
        keywords: r.keywords,
        language: r.language.toLowerCase() as "en" | "ur" | "pa",
      }));
      cache = { entries, at: Date.now() };
      return entries;
    }
  } catch {
    // Database unavailable (local dev without Postgres) — fall through.
  }

  cache = { entries: KNOWLEDGE_BASE, at: Date.now() };
  return KNOWLEDGE_BASE;
}

/** Return the highest-scoring knowledge entries for a citizen's message. */
export async function retrieveKnowledge(
  query: string,
  limit = 6
): Promise<KnowledgeEntry[]> {
  const entries = await loadEntries();
  return scoreEntries(entries, query, limit);
}

/** Synchronous scoring against a supplied set — used by tests and the seed. */
export function scoreEntries(
  entries: KnowledgeEntry[],
  query: string,
  limit = 6
): KnowledgeEntry[] {
  const q = normalize(query);
  if (!q) return [];
  const terms = new Set(q.split(" ").filter((t) => t.length > 2));

  return entries
    .map((entry) => {
      let score = 0;
      for (const kw of entry.keywords) {
        if (q.includes(normalize(kw))) score += 3;
      }
      for (const word of normalize(entry.question).split(" ")) {
        if (word.length > 2 && terms.has(word)) score += 1;
      }
      if (q.includes(normalize(entry.category))) score += 2;
      return { entry, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.entry);
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9؀-ۿ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
