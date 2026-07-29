import { audit, withPermission } from "@/lib/rbac";
import {
  ALLOWED_EXTENSIONS,
  MAX_UPLOAD_BYTES,
  isAllowedFile,
  storeFile,
} from "@/lib/training/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Upload the PDF for a downloadable form and return its stored URL, which the
 * caller then saves against the form record. Kept separate from the form CRUD
 * so a file can be replaced without rewriting the rest of the record.
 */
export const POST = withPermission("content.write", async (req, session) => {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");

  if (!form || !(file instanceof File)) {
    return Response.json({ error: "Attach a file to upload." }, { status: 400 });
  }
  if (!isAllowedFile(file.name)) {
    return Response.json(
      { error: `Unsupported file type. Allowed: ${[...ALLOWED_EXTENSIONS].join(", ")}` },
      { status: 415 }
    );
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return Response.json(
      { error: `File is too large. The limit is ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.` },
      { status: 413 }
    );
  }

  const stored = await storeFile("forms", file);

  await audit({
    action: "form.upload",
    entity: "DownloadableForm",
    metadata: { fileName: stored.fileName, size: stored.size, by: session.name },
    userId: session.sub,
  });

  return Response.json(
    {
      fileUrl: stored.url,
      fileName: stored.fileName,
      mimeType: stored.mimeType,
      size: stored.size,
    },
    { status: 201 }
  );
});
