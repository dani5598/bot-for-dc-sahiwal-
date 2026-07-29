import { collectionHandlers } from "@/lib/admin/crud";
import { announcementCreateSchema, announcementUpdateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Announcement management: notices, press releases and emergency alerts.
 * Scheduling, pinning and archiving are plain fields — the public endpoint
 * filters on them, so publishing is a single PATCH.
 */
export const { GET, POST } = collectionHandlers({
  model: "announcement",
  entity: "Announcement",
  createSchema: announcementCreateSchema,
  updateSchema: announcementUpdateSchema,
  searchFields: ["title", "body"],
  defaultOrderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
});
