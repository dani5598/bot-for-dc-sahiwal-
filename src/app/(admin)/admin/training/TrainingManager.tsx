"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Upload, Check, X, FileText, Eye, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatDate, cn } from "@/lib/utils";

const DOC_TYPES = [
  { value: "NOTIFICATION", label: "Government notification" },
  { value: "SOP", label: "Standard operating procedure" },
  { value: "CIRCULAR", label: "Circular" },
  { value: "CITIZEN_CHARTER", label: "Citizen Charter" },
  { value: "POLICY", label: "Policy" },
  { value: "SERVICE_MANUAL", label: "Service manual" },
  { value: "FAQ", label: "FAQ sheet" },
  { value: "OTHER", label: "Other" },
];

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-accent/20 text-accent-foreground",
  APPROVED: "bg-primary/10 text-primary",
  PROCESSED: "bg-primary text-primary-foreground",
  REJECTED: "bg-destructive/10 text-destructive",
};

interface TrainingDoc {
  id: string;
  title: string;
  docType: string;
  fileName: string;
  sizeBytes: number;
  status: string;
  language: string;
  entriesCreated: number;
  notes: string | null;
  createdAt: string;
  uploader: { name: string } | null;
}

export function TrainingManager({
  categories,
  canApprove,
}: {
  categories: string[];
  canApprove: boolean;
}) {
  const [docs, setDocs] = useState<TrainingDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/training?take=100");
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Could not load documents.");
      setDocs(data.items ?? []);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function review(id: string, action: "approve" | "reject") {
    const res = await fetch(`/api/admin/training/${id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      alert(data?.error ?? "Could not complete the review.");
      return;
    }
    if (action === "approve") {
      alert(`Approved. ${data.entriesCreated} knowledge entries added under "${data.category}".`);
    }
    void load();
  }

  async function remove(id: string, title: string) {
    if (!confirm(`Delete "${title}"? Knowledge entries created from it are kept.`)) return;
    const res = await fetch(`/api/admin/training/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not delete this document.");
      return;
    }
    void load();
  }

  return (
    <>
      <PageHeader
        title="AI Training"
        description="Upload government notifications, SOPs, circulars, the Citizen Charter, policies, service manuals and FAQ sheets. Text is extracted on upload so you can review exactly what the assistant would learn; nothing reaches the knowledge base until a document is approved."
      />

      <Uploader categories={categories} onUploaded={load} />

      {error && (
        <Card className="mb-4 border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Card>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Loading…
          </div>
        ) : docs.length === 0 ? (
          <p className="p-12 text-center text-sm text-muted-foreground">
            No training documents uploaded yet.
          </p>
        ) : (
          <ul className="divide-y">
            {docs.map((doc) => (
              <li key={doc.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <FileText className="size-4 shrink-0 text-muted-foreground" />
                      <span className="font-medium">{doc.title}</span>
                      <Badge className={STATUS_STYLES[doc.status]}>{doc.status}</Badge>
                      <Badge className="text-[10px]">{doc.docType.replace(/_/g, " ")}</Badge>
                      <Badge className="text-[10px]">{doc.language}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {doc.fileName} · {(doc.sizeBytes / 1024).toFixed(0)} KB ·{" "}
                      {doc.uploader?.name ?? "Unknown"} · {formatDate(doc.createdAt)}
                      {doc.entriesCreated > 0 && ` · ${doc.entriesCreated} entries created`}
                    </p>
                    {doc.notes && (
                      <p className="mt-1.5 text-xs text-muted-foreground">{doc.notes}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => setPreviewId(doc.id)}
                    >
                      <Eye className="size-3.5" /> Preview
                    </Button>
                    {canApprove && doc.status === "PENDING" && (
                      <>
                        <Button size="sm" className="gap-1.5" onClick={() => review(doc.id, "approve")}>
                          <Check className="size-3.5" /> Approve
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-1.5 text-destructive hover:bg-destructive/10"
                          onClick={() => review(doc.id, "reject")}
                        >
                          <X className="size-3.5" /> Reject
                        </Button>
                      </>
                    )}
                    {canApprove && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => remove(doc.id, doc.title)}
                        aria-label={`Delete ${doc.title}`}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {previewId && <PreviewDialog id={previewId} onClose={() => setPreviewId(null)} />}
    </>
  );
}

function Uploader({
  categories,
  onUploaded,
}: {
  categories: string[];
  onUploaded: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) {
      setMessage({ ok: false, text: "Choose a file to upload." });
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/training", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Upload failed.");

      setMessage({
        ok: data.extraction?.ok ?? false,
        text: data.extraction?.ok
          ? `Uploaded. ${data.extraction.characters.toLocaleString()} characters extracted — review and approve below.`
          : data.extraction?.reason ?? "Uploaded, but no text could be extracted.",
      });
      formEl.reset();
      onUploaded();
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mb-6 p-5">
      <h2 className="text-sm font-semibold">Upload a document</h2>
      <form onSubmit={submit} className="mt-4 grid gap-3 md:grid-cols-4">
        <div className="md:col-span-2">
          <label htmlFor="t-title" className="mb-1.5 block text-xs font-medium">
            Title
          </label>
          <Input id="t-title" name="title" placeholder="Citizen Charter 2026" />
        </div>
        <div>
          <label htmlFor="t-type" className="mb-1.5 block text-xs font-medium">
            Document type
          </label>
          <Select id="t-type" name="docType" defaultValue="OTHER">
            {DOC_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="t-lang" className="mb-1.5 block text-xs font-medium">
            Language
          </label>
          <Select id="t-lang" name="language" defaultValue="EN">
            <option value="EN">English</option>
            <option value="UR">Urdu</option>
            <option value="PA">Punjabi</option>
          </Select>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="t-cat" className="mb-1.5 block text-xs font-medium">
            Knowledge-base category
          </label>
          <Select id="t-cat" name="category" defaultValue="General Information">
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-end gap-2 md:col-span-2">
          <label
            className={cn(
              buttonVariants({ variant: "outline" }),
              "cursor-pointer gap-1.5",
              busy && "pointer-events-none opacity-50"
            )}
          >
            <input
              type="file"
              name="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.md"
              className="hidden"
              onChange={(e) => {
                const label = e.target.parentElement?.querySelector("[data-file-label]");
                if (label) label.textContent = e.target.files?.[0]?.name ?? "Choose file";
              }}
            />
            <Upload className="size-4" />
            <span data-file-label>Choose file</span>
          </label>
          <Button type="submit" disabled={busy} className="gap-1.5">
            {busy && <Loader2 className="size-4 animate-spin" />}
            Upload
          </Button>
        </div>
      </form>

      {message && (
        <p
          className={cn(
            "mt-3 rounded-lg px-3 py-2 text-sm",
            message.ok ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
          )}
        >
          {message.text}
        </p>
      )}
    </Card>
  );
}

function PreviewDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const [data, setData] = useState<{
    document: { title: string; extractedText: string | null };
    preview: { question: string; answer: string }[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/admin/training/${id}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error ?? "Could not load the document.");
        setData(json);
      })
      .catch((e) => setError((e as Error).message));
  }, [id]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-10"
      role="dialog"
      aria-modal="true"
      aria-label="Training document preview"
    >
      <Card className="w-full max-w-3xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-semibold">
            {data?.document.title ?? "Preview"}
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close">
            <X className="size-4" />
          </Button>
        </div>

        <div className="max-h-[70dvh] overflow-y-auto p-6">
          {error && <p className="text-sm text-destructive">{error}</p>}
          {!data && !error && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Loading…
            </p>
          )}

          {data && (
            <>
              <h3 className="mb-2 text-sm font-semibold">
                Entries that approval would create ({data.preview.length})
              </h3>
              {data.preview.length === 0 ? (
                <p className="mb-6 text-sm text-muted-foreground">
                  No question-and-answer content could be identified. Approving this document
                  would add nothing — add the entries manually under Knowledge Base instead.
                </p>
              ) : (
                <ul className="mb-6 space-y-3">
                  {data.preview.slice(0, 20).map((p, i) => (
                    <li key={i} className="rounded-xl border p-3">
                      <p className="text-sm font-medium">{p.question}</p>
                      <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{p.answer}</p>
                    </li>
                  ))}
                </ul>
              )}

              <h3 className="mb-2 text-sm font-semibold">Extracted text</h3>
              <pre className="scroll-slim max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-secondary p-3 text-xs">
                {data.document.extractedText ?? "No text was extracted from this file."}
              </pre>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
