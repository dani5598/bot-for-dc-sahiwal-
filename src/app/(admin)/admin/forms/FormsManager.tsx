"use client";

import { useState } from "react";
import { Loader2, Upload, Check } from "lucide-react";
import { ResourceManager, type FieldDef } from "@/components/admin/ResourceManager";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FORM_CATEGORIES } from "@/data/forms";
import { cn } from "@/lib/utils";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title (English)", type: "text", required: true },
  { name: "titleUr", label: "Title (Urdu)", type: "text", rtlHint: true },
  { name: "titlePa", label: "Title (Punjabi)", type: "text", rtlHint: true },
  { name: "description", label: "Description", type: "textarea" },
  { name: "descriptionUr", label: "Description (Urdu)", type: "textarea", rtlHint: true },
  {
    name: "category",
    label: "Category",
    type: "select",
    required: true,
    inTable: true,
    options: FORM_CATEGORIES.map((c) => ({ value: c, label: c })),
  },
  {
    name: "fileUrl",
    label: "File URL",
    type: "text",
    required: true,
    help: "Upload a PDF above, then paste the returned URL here.",
  },
  { name: "fileName", label: "File name", type: "text", required: true },
  { name: "mimeType", label: "MIME type", type: "text" },
  {
    name: "isActive",
    label: "Published",
    type: "boolean",
    inTable: true,
    help: "Only published forms are offered to citizens",
  },
  {
    name: "downloadCount",
    label: "Downloads",
    type: "number",
    inTable: true,
    immutableAfterCreate: true,
  },
];

export function FormsManager({ canWrite }: { canWrite: boolean }) {
  return (
    <>
      {canWrite && <FormUploader />}
      <ResourceManager
        title="Downloadable Forms"
        description="Application forms citizens can download from the website and receive over WhatsApp. A form stays hidden until it is marked published, so a record without a real PDF never produces a broken link."
        endpoint="/api/admin/forms"
        fields={FIELDS}
        titleField="title"
        subtitleField="fileName"
        canWrite={canWrite}
      />
    </>
  );
}

/** Upload panel that returns the stored URL for pasting into a form record. */
function FormUploader() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ fileUrl: string; fileName: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setBusy(true);
    setError(null);
    setResult(null);

    const body = new FormData();
    body.append("file", file);

    try {
      const res = await fetch("/api/admin/forms/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Upload failed.");
      setResult({ fileUrl: data.fileUrl, fileName: data.fileName });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mb-6 p-5">
      <h2 className="text-sm font-semibold">Upload a form file</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Upload the PDF first, then create or edit the form record and paste the returned
        file URL and name.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label
          className={cn(
            buttonVariants({ variant: "outline" }),
            "cursor-pointer gap-1.5",
            busy && "pointer-events-none opacity-50"
          )}
        >
          <input
            type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx"
            className="hidden"
            onChange={upload}
            disabled={busy}
          />
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          Choose file
        </label>

        {result && (
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-primary/10 px-3 py-2 text-sm">
            <Check className="size-4 shrink-0 text-primary" />
            <Input readOnly value={result.fileUrl} className="h-8 flex-1 bg-transparent text-xs" />
            <Input readOnly value={result.fileName} className="h-8 w-48 bg-transparent text-xs" />
          </div>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
    </Card>
  );
}
