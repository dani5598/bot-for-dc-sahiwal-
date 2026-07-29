import { collectionHandlers } from "@/lib/admin/crud";
import { knowledgeCreateSchema, knowledgeUpdateSchema } from "@/lib/admin/schemas";
import { invalidateKnowledgeCache } from "@/lib/ai/knowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, POST } = collectionHandlers({
  model: "knowledgeEntry",
  entity: "KnowledgeEntry",
  createSchema: knowledgeCreateSchema,
  updateSchema: knowledgeUpdateSchema,
  searchFields: ["question", "answer", "category", "slug"],
  defaultOrderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
  // The assistant caches the knowledge base for a minute; drop it immediately
  // so an edit is reflected in the next answer.
  onChange: invalidateKnowledgeCache,
});
