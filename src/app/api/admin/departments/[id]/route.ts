import { itemHandlers } from "@/lib/admin/crud";
import { departmentCreateSchema, departmentUpdateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, PATCH, DELETE } = itemHandlers({
  model: "department",
  entity: "Department",
  createSchema: departmentCreateSchema,
  updateSchema: departmentUpdateSchema,
});
