import { collectionHandlers } from "@/lib/admin/crud";
import { departmentCreateSchema, departmentUpdateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, POST } = collectionHandlers({
  model: "department",
  entity: "Department",
  createSchema: departmentCreateSchema,
  updateSchema: departmentUpdateSchema,
  searchFields: ["name", "description", "slug"],
  defaultOrderBy: { sortOrder: "asc" },
  listArgs: { include: { _count: { select: { services: true } } } },
});
