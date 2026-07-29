import { itemHandlers } from "@/lib/admin/crud";
import {
  emergencyContactCreateSchema,
  emergencyContactUpdateSchema,
} from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, PATCH, DELETE } = itemHandlers({
  model: "emergencyContact",
  entity: "EmergencyContact",
  createSchema: emergencyContactCreateSchema,
  updateSchema: emergencyContactUpdateSchema,
});
