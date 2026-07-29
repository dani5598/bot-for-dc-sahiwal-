/**
 * Local file storage for AI-training uploads and downloadable forms.
 *
 * Files are written under `UPLOAD_DIR` (default `./uploads`) which is mounted
 * as a volume in Docker. Swapping this for S3 or Azure Blob means replacing
 * these two functions — nothing else touches the filesystem.
 */
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { join, extname, resolve } from "node:path";
import { randomUUID } from "node:crypto";

const UPLOAD_ROOT = resolve(process.env.UPLOAD_DIR ?? "./uploads");

/** Extensions accepted for training documents and form uploads. */
export const ALLOWED_EXTENSIONS = new Set([
  ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv", ".txt", ".md",
]);

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

export interface StoredFile {
  fileName: string;
  storedName: string;
  url: string;
  path: string;
  size: number;
  mimeType: string;
}

export function isAllowedFile(fileName: string): boolean {
  return ALLOWED_EXTENSIONS.has(extname(fileName).toLowerCase());
}

/** Persist an uploaded file under a random name, preserving the extension. */
export async function storeFile(
  folder: "training" | "forms",
  file: File
): Promise<StoredFile> {
  const ext = extname(file.name).toLowerCase();
  const storedName = `${randomUUID()}${ext}`;
  const dir = join(UPLOAD_ROOT, folder);
  await mkdir(dir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  const path = join(dir, storedName);
  await writeFile(path, buffer);

  return {
    fileName: file.name,
    storedName,
    url: `/api/files/${folder}/${storedName}`,
    path,
    size: buffer.byteLength,
    mimeType: file.type || "application/octet-stream",
  };
}

export async function deleteFile(folder: "training" | "forms", storedName: string): Promise<void> {
  try {
    await unlink(join(UPLOAD_ROOT, folder, storedName));
  } catch {
    // Already gone — nothing to do.
  }
}

/**
 * Resolve a stored file path, rejecting anything that escapes the upload root.
 * Returns null when the name is not a plain file name.
 */
export function resolveStoredPath(folder: string, storedName: string): string | null {
  if (folder !== "training" && folder !== "forms") return null;
  if (!/^[A-Za-z0-9._-]+$/.test(storedName)) return null;

  const path = resolve(join(UPLOAD_ROOT, folder, storedName));
  if (!path.startsWith(resolve(join(UPLOAD_ROOT, folder)))) return null;
  return path;
}
