import { prisma } from "@/lib/db";
import { audit, withPermission } from "@/lib/rbac";
import { pagination } from "@/lib/http";
import { extractText } from "@/lib/training/extract";
import {
  isAllowedFile,
  storeFile,
  MAX_UPLOAD_BYTES,
  ALLOWED_EXTENSIONS,
} from "@/lib/training/storage";
import { KB_CATEGORIES } from "@/data/knowledge-base";
import { Language as PrismaLanguage } from "@prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DOC_TYPES = [
  "NOTIFICATION",
  "SOP",
  "CIRCULAR",
  "CITIZEN_CHARTER",
  "POLICY",
  "SERVICE_MANUAL",
  "FAQ",
  "OTHER",
];

/** List training documents awaiting review or already processed. */
export const GET = withPermission("training.upload", async (req) => {
  const url = new URL(req.url);
  const { take, skip } = pagination(url);
  const status = url.searchParams.get("status");
  const where = status ? { status: status as never } : {};

  const [items, total] = await Promise.all([
    prisma.trainingDocument.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      select: {
        id: true,
        title: true,
        docType: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        status: true,
        language: true,
        entriesCreated: true,
        notes: true,
        createdAt: true,
        approvedAt: true,
        processedAt: true,
        uploader: { select: { id: true, name: true } },
      },
    }),
    prisma.trainingDocument.count({ where }),
  ]);

  return Response.json({
    items,
    total,
    take,
    skip,
    docTypes: DOC_TYPES,
    categories: KB_CATEGORIES,
  });
});

/**
 * Upload a document for AI training (multipart/form-data).
 *
 * The upload is stored and its text extracted immediately so a reviewer can
 * see exactly what the assistant would learn. Nothing reaches the knowledge
 * base until the document is approved.
 */
export const POST = withPermission("training.upload", async (req, session) => {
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

  const title = String(form.get("title") ?? file.name).slice(0, 240);
  const docTypeRaw = String(form.get("docType") ?? "OTHER").toUpperCase();
  const docType = DOC_TYPES.includes(docTypeRaw) ? docTypeRaw : "OTHER";
  const languageRaw = String(form.get("language") ?? "EN").toUpperCase();
  const language = (["EN", "UR", "PA"].includes(languageRaw) ? languageRaw : "EN") as PrismaLanguage;
  const categoryRaw = String(form.get("category") ?? "General Information");
  const category = (KB_CATEGORIES as readonly string[]).includes(categoryRaw)
    ? categoryRaw
    : "General Information";

  const stored = await storeFile("training", file);
  const buffer = Buffer.from(await file.arrayBuffer());
  const extraction = await extractText(buffer, stored.mimeType, file.name);

  const document = await prisma.trainingDocument.create({
    data: {
      title,
      docType,
      category,
      fileName: stored.fileName,
      fileUrl: stored.url,
      mimeType: stored.mimeType,
      sizeBytes: stored.size,
      language,
      extractedText: extraction.ok ? extraction.text.slice(0, 500_000) : null,
      notes: extraction.ok
        ? `Text extracted (${extraction.method}), ${extraction.text.length} characters.`
        : extraction.reason,
      uploadedBy: session.sub,
    },
    select: {
      id: true,
      title: true,
      docType: true,
      fileName: true,
      status: true,
      notes: true,
      createdAt: true,
    },
  });

  await audit({
    action: "training.upload",
    entity: "TrainingDocument",
    entityId: document.id,
    metadata: { fileName: stored.fileName, docType, extracted: extraction.ok, by: session.name },
    userId: session.sub,
  });

  return Response.json(
    {
      document,
      extraction: extraction.ok
        ? { ok: true, characters: extraction.text.length, method: extraction.method }
        : { ok: false, reason: extraction.reason },
    },
    { status: 201 }
  );
});
