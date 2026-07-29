import { itemHandlers } from "@/lib/admin/crud";
import { serviceCreateSchema, serviceUpdateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, PATCH, DELETE } = itemHandlers({
  model: "service",
  entity: "Service",
  createSchema: serviceCreateSchema,
  updateSchema: serviceUpdateSchema,
});
