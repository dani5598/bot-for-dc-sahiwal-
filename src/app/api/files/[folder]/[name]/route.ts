import { readFile, stat } from "node:fs/promises";
import { extname } from "node:path";
import { resolveStoredPath } from "@/lib/training/storage";
import { getSession } from "@/lib/rbac";
import { notFound } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".csv": "text/csv",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

/**
 * Serve an uploaded file.
 *
 * Downloadable forms are public — that is the point of publishing them.
 * Training documents are internal working material and require a signed-in
 * member of staff.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ folder: string; name: string }> }
) {
  const { folder, name } = await params;

  if (folder === "training") {
    const session = await getSession();
    if (!session || session.role === "CITIZEN") {
      return Response.json({ error: "Sign in to access this file." }, { status: 401 });
    }
  }

  const path = resolveStoredPath(folder, name);
  if (!path) return notFound("File not found.");

  try {
    const info = await stat(path);
    if (!info.isFile()) return notFound("File not found.");

    const data = await readFile(path);
    const ext = extname(name).toLowerCase();

    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Content-Length": String(info.size),
        "Content-Disposition": `inline; filename="${name}"`,
        "Cache-Control": folder === "forms" ? "public, max-age=3600" : "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return notFound("File not found.");
  }
}
