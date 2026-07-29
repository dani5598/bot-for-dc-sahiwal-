import { collectionHandlers } from "@/lib/admin/crud";
import { serviceCreateSchema, serviceUpdateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, POST } = collectionHandlers({
  model: "service",
  entity: "Service",
  createSchema: serviceCreateSchema,
  updateSchema: serviceUpdateSchema,
  searchFields: ["title", "description", "slug"],
  defaultOrderBy: { sortOrder: "asc" },
  listArgs: { include: { department: { select: { id: true, name: true, slug: true } } } },
});
