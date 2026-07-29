import { collectionHandlers } from "@/lib/admin/crud";
import {
  emergencyContactCreateSchema,
  emergencyContactUpdateSchema,
} from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, POST } = collectionHandlers({
  model: "emergencyContact",
  entity: "EmergencyContact",
  createSchema: emergencyContactCreateSchema,
  updateSchema: emergencyContactUpdateSchema,
  searchFields: ["name", "phone", "category", "description"],
  defaultOrderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
});
