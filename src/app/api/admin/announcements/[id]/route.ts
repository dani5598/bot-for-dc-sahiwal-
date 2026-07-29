import { itemHandlers } from "@/lib/admin/crud";
import { announcementCreateSchema, announcementUpdateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, PATCH, DELETE } = itemHandlers({
  model: "announcement",
  entity: "Announcement",
  createSchema: announcementCreateSchema,
  updateSchema: announcementUpdateSchema,
});
