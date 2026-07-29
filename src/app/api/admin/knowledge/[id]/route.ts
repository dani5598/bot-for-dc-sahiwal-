import { itemHandlers } from "@/lib/admin/crud";
import { knowledgeCreateSchema, knowledgeUpdateSchema } from "@/lib/admin/schemas";
import { invalidateKnowledgeCache } from "@/lib/ai/knowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, PATCH, DELETE } = itemHandlers({
  model: "knowledgeEntry",
  entity: "KnowledgeEntry",
  createSchema: knowledgeCreateSchema,
  updateSchema: knowledgeUpdateSchema,
  onChange: invalidateKnowledgeCache,
});
