import { collectionHandlers } from "@/lib/admin/crud";
import { formCreateSchema, formUpdateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, POST } = collectionHandlers({
  model: "downloadableForm",
  entity: "DownloadableForm",
  createSchema: formCreateSchema,
  updateSchema: formUpdateSchema,
  searchFields: ["title", "description", "category", "fileName"],
  defaultOrderBy: [{ category: "asc" }, { title: "asc" }],
});
