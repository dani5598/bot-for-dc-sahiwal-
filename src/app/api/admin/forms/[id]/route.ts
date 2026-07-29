import { itemHandlers } from "@/lib/admin/crud";
import { formCreateSchema, formUpdateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const { GET, PATCH, DELETE } = itemHandlers({
  model: "downloadableForm",
  entity: "DownloadableForm",
  createSchema: formCreateSchema,
  updateSchema: formUpdateSchema,
});
