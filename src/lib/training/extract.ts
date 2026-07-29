/**
 * Text extraction and knowledge-entry derivation for AI training uploads.
 *
 * Supported: PDF, Word (.docx), Excel (.xlsx/.csv), plain text and Markdown —
 * i.e. the formats government notifications, SOPs, circulars, the Citizen
 * Charter, policies, service manuals and FAQ sheets actually arrive in.
 *
 * PDF and Office formats are container formats; a pure-JS reader for each is a
 * heavy dependency, so this module extracts what it can without one and is
 * explicit when it cannot. `extractText` returns `null` for a format it cannot
 * read, and the caller keeps the document PENDING with a clear note rather
 * than fabricating content — an assistant trained on garbage is worse than one
 * that says it doesn't know.
 */

export type ExtractionResult =
  | { ok: true; text: string; method: string }
  | { ok: false; reason: string };

const TEXT_MIME = /^(text\/|application\/json|application\/xml)/;

export async function extractText(
  buffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<ExtractionResult> {
  const ext = fileName.toLowerCase().split(".").pop() ?? "";

  // --- Plain text, Markdown, CSV -------------------------------------------
  if (TEXT_MIME.test(mimeType) || ["txt", "md", "csv", "json"].includes(ext)) {
    return { ok: true, text: buffer.toString("utf8"), method: "utf8" };
  }

  // --- OOXML (.docx / .xlsx) -----------------------------------------------
  // Office files are ZIP archives of XML. Rather than depend on a full unzip
  // implementation, recover the readable runs that survive in the raw stream
  // and flag low-yield results for manual review.
  if (["docx", "xlsx", "pptx"].includes(ext)) {
    const recovered = recoverReadableText(buffer);
    if (recovered.length > 200) {
      return { ok: true, text: recovered, method: "ooxml-scan" };
    }
    return {
      ok: false,
      reason:
        "This Office file is compressed and could not be read automatically. Save it as PDF or plain text and upload again, or paste the content into the notes field.",
    };
  }

  // --- PDF ------------------------------------------------------------------
  if (ext === "pdf" || mimeType === "application/pdf") {
    const recovered = extractPdfText(buffer);
    if (recovered.length > 200) {
      return { ok: true, text: recovered, method: "pdf-scan" };
    }
    return {
      ok: false,
      reason:
        "This PDF appears to be scanned or compressed, so no text could be extracted. Upload a text-based PDF, or paste the content into the notes field.",
    };
  }

  return {
    ok: false,
    reason: `Unsupported file type "${ext || mimeType}". Upload PDF, Word, Excel, CSV, Markdown or plain text.`,
  };
}

/**
 * Pull text out of uncompressed PDF content streams (`(…) Tj` and `[…] TJ`
 * operators). Works for PDFs produced by most government word processors;
 * scanned images yield nothing, which is reported honestly.
 */
function extractPdfText(buffer: Buffer): string {
  const raw = buffer.toString("latin1");
  const out: string[] = [];

  const showText = /\((?:\\.|[^\\()])*\)\s*Tj/g;
  const showArray = /\[((?:\((?:\\.|[^\\()])*\)|[^\][])*)\]\s*TJ/g;

  let match: RegExpExecArray | null;
  while ((match = showText.exec(raw)) !== null) {
    out.push(decodePdfString(match[0].slice(1, match[0].lastIndexOf(")"))));
  }
  while ((match = showArray.exec(raw)) !== null) {
    const parts = match[1].match(/\((?:\\.|[^\\()])*\)/g) ?? [];
    out.push(parts.map((p) => decodePdfString(p.slice(1, -1))).join(""));
  }

  return normalizeWhitespace(out.join("\n"));
}

function decodePdfString(s: string): string {
  return s
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\([()\\])/g, "$1")
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
}

/** Recover printable ASCII/Unicode runs from a binary container. */
function recoverReadableText(buffer: Buffer): string {
  const text = buffer.toString("utf8");
  const runs = text.match(/[\p{L}\p{N}\p{P}\p{Zs}]{24,}/gu) ?? [];
  return normalizeWhitespace(runs.join("\n"));
}

function normalizeWhitespace(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export interface DerivedEntry {
  question: string;
  answer: string;
  keywords: string[];
}

/**
 * Derive candidate knowledge-base entries from extracted text.
 *
 * Two shapes are recognised, both common in government documents:
 *   1. Explicit Q&A — "Q: … A: …" or "Question: … Answer: …"
 *   2. Headed sections — a short heading line followed by a paragraph
 *
 * Everything derived here is a *draft*: entries are only written to the
 * knowledge base when an administrator approves the document.
 */
export function deriveEntries(text: string, maxEntries = 60): DerivedEntry[] {
  const entries: DerivedEntry[] = [];

  // --- Explicit question/answer pairs --------------------------------------
  const qa = /(?:^|\n)\s*(?:Q(?:uestion)?\s*[:.\-]\s*)(.+?)\n+\s*(?:A(?:nswer)?\s*[:.\-]\s*)([\s\S]+?)(?=\n\s*Q(?:uestion)?\s*[:.\-]|\n{2,}|$)/gi;
  let match: RegExpExecArray | null;
  while ((match = qa.exec(text)) !== null && entries.length < maxEntries) {
    const question = clean(match[1]);
    const answer = clean(match[2]);
    if (question.length > 8 && answer.length > 20) {
      entries.push({ question, answer, keywords: keywordsFrom(`${question} ${answer}`) });
    }
  }
  if (entries.length) return entries;

  // --- Headed sections ------------------------------------------------------
  const blocks = text.split(/\n{2,}/);
  for (let i = 0; i < blocks.length && entries.length < maxEntries; i++) {
    const block = clean(blocks[i]);
    if (!block) continue;

    const lines = block.split("\n");
    const heading = clean(lines[0]);
    const body = clean(lines.slice(1).join(" ")) || clean(blocks[i + 1] ?? "");

    const looksLikeHeading =
      heading.length >= 8 &&
      heading.length <= 140 &&
      !heading.endsWith(".") &&
      body.length > 60;

    if (looksLikeHeading) {
      entries.push({
        question: heading.endsWith("?") ? heading : `${heading}`,
        answer: body.slice(0, 4000),
        keywords: keywordsFrom(`${heading} ${body}`),
      });
    }
  }

  return entries;
}

function clean(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

const KEYWORD_STOP = new Set([
  "the", "and", "for", "with", "that", "this", "from", "shall", "will", "are",
  "any", "all", "may", "has", "have", "been", "which", "such", "their", "they",
  "under", "into", "upon", "than", "then", "there", "these", "those", "these",
]);

function keywordsFrom(text: string, limit = 12): string[] {
  const counts = new Map<string, number>();
  for (const raw of text.toLowerCase().split(/[^a-z؀-ۿ]+/)) {
    const word = raw.trim();
    if (word.length < 4 || KEYWORD_STOP.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([w]) => w);
}
