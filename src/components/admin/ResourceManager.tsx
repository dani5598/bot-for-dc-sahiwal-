"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Plus, Pencil, Trash2, Search, X, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "./PageHeader";
import { cn } from "@/lib/utils";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "select"
  | "list"
  | "date";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: { value: string; label: string }[];
  /** Show in the table as well as the form. */
  inTable?: boolean;
  /** Renders the value in the table. */
  render?: (value: unknown, row: Record<string, unknown>) => React.ReactNode;
  /** Field is set by the system and cannot be edited after creation. */
  immutableAfterCreate?: boolean;
  rtlHint?: boolean;
}

export interface ResourceManagerProps {
  title: string;
  description: string;
  endpoint: string;
  fields: FieldDef[];
  /** Column shown as the row's primary label. */
  titleField: string;
  /** Optional secondary line under the title. */
  subtitleField?: string;
  emptyMessage?: string;
  canWrite: boolean;
}

type Row = Record<string, unknown> & { id: string };

/**
 * Generic list-and-edit screen for the content modules.
 *
 * The admin content APIs share one shape (list/create/update/delete with the
 * same envelope), so a single component driven by a field definition gives
 * every module a consistent, accessible editor instead of seven near-identical
 * screens drifting apart over time.
 */
export function ResourceManager({
  title,
  description,
  endpoint,
  fields,
  titleField,
  subtitleField,
  emptyMessage = "Nothing here yet.",
  canWrite,
}: ResourceManagerProps) {
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Row | "new" | null>(null);

  const tableFields = useMemo(() => fields.filter((f) => f.inTable), [fields]);

  const load = useCallback(
    async (q = "") => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${endpoint}?take=100${q ? `&q=${encodeURIComponent(q)}` : ""}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Could not load records.");
        setRows(data.items ?? []);
        setTotal(data.total ?? 0);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [endpoint]
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function remove(row: Row) {
    const label = String(row[titleField] ?? row.id);
    if (!confirm(`Delete "${label}"? This cannot be undone.`)) return;

    const res = await fetch(`${endpoint}/${row.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not delete this record.");
      return;
    }
    void load(query);
  }

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        action={
          canWrite && (
            <Button onClick={() => setEditing("new")} className="gap-1.5">
              <Plus className="size-4" /> Add new
            </Button>
          )
        }
      />

      <div className="mb-4 flex items-center gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load(query)}
            placeholder="Search…"
            className="ps-9"
            aria-label={`Search ${title}`}
          />
        </div>
        <Button variant="outline" onClick={() => load(query)}>
          Search
        </Button>
        {query && (
          <Button
            variant="ghost"
            onClick={() => {
              setQuery("");
              void load("");
            }}
          >
            Clear
          </Button>
        )}
        <span className="ms-auto hidden text-sm text-muted-foreground sm:block">
          {total} record{total === 1 ? "" : "s"}
        </span>
      </div>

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
        ) : rows.length === 0 ? (
          <p className="p-12 text-center text-sm text-muted-foreground">{emptyMessage}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-secondary/50 text-start">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">Item</th>
                  {tableFields.map((f) => (
                    <th key={f.name} className="px-4 py-3 text-start font-medium">
                      {f.label}
                    </th>
                  ))}
                  {canWrite && <th className="px-4 py-3 text-end font-medium">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b last:border-0 hover:bg-secondary/30">
                    <td className="max-w-md px-4 py-3">
                      <p className="font-medium">{String(row[titleField] ?? "—")}</p>
                      {subtitleField && (
                        <p className="line-clamp-1 text-xs text-muted-foreground">
                          {String(row[subtitleField] ?? "")}
                        </p>
                      )}
                    </td>
                    {tableFields.map((f) => (
                      <td key={f.name} className="px-4 py-3 align-top">
                        {f.render ? f.render(row[f.name], row) : defaultCell(row[f.name])}
                      </td>
                    ))}
                    {canWrite && (
                      <td className="px-4 py-3 text-end">
                        <div className="inline-flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditing(row)}
                            aria-label={`Edit ${String(row[titleField] ?? "")}`}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => remove(row)}
                            aria-label={`Delete ${String(row[titleField] ?? "")}`}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editing && (
        <RecordEditor
          endpoint={endpoint}
          fields={fields}
          record={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            void load(query);
          }}
        />
      )}
    </>
  );
}

function defaultCell(value: unknown): React.ReactNode {
  if (value === null || value === undefined || value === "") {
    return <span className="text-muted-foreground">—</span>;
  }
  if (typeof value === "boolean") {
    return (
      <Badge className={value ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}>
        {value ? "Yes" : "No"}
      </Badge>
    );
  }
  if (Array.isArray(value)) {
    return <span className="text-muted-foreground">{value.length} item(s)</span>;
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return <span>{String(obj.name ?? obj.title ?? "—")}</span>;
  }
  const text = String(value);
  return <span className="line-clamp-2">{text.length > 80 ? `${text.slice(0, 80)}…` : text}</span>;
}

// ---------------------------------------------------------------------------
//  Editor dialog
// ---------------------------------------------------------------------------

function RecordEditor({
  endpoint,
  fields,
  record,
  onClose,
  onSaved,
}: {
  endpoint: string;
  fields: FieldDef[];
  record: Row | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isNew = record === null;
  const [values, setValues] = useState<Record<string, unknown>>(() => initialValues(fields, record));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});

    const payload = buildPayload(fields, values, isNew);

    try {
      const res = await fetch(isNew ? endpoint : `${endpoint}/${record.id}`, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        if (Array.isArray(data?.details)) {
          setFieldErrors(
            Object.fromEntries(
              data.details.map((d: { field: string; message: string }) => [d.field, d.message])
            )
          );
        }
        throw new Error(data?.error ?? "Could not save this record.");
      }
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-10"
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? "Add record" : "Edit record"}
    >
      <Card className="w-full max-w-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-semibold">{isNew ? "Add new" : "Edit"}</h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close">
            <X className="size-4" />
          </Button>
        </div>

        <form onSubmit={save} className="space-y-4 p-6">
          {fields.map((field) => {
            const disabled = !isNew && field.immutableAfterCreate;
            const value = values[field.name];
            const fieldError = fieldErrors[field.name];

            return (
              <div key={field.name}>
                <label
                  htmlFor={`field-${field.name}`}
                  className="mb-1.5 block text-sm font-medium"
                >
                  {field.label}
                  {field.required && <span className="text-destructive"> *</span>}
                </label>

                {field.type === "textarea" || field.type === "list" ? (
                  <Textarea
                    id={`field-${field.name}`}
                    value={
                      field.type === "list"
                        ? Array.isArray(value)
                          ? (value as string[]).join("\n")
                          : ""
                        : (value as string) ?? ""
                    }
                    onChange={(e) =>
                      setValues((v) => ({ ...v, [field.name]: e.target.value }))
                    }
                    placeholder={field.placeholder}
                    disabled={disabled}
                    required={field.required}
                    className={cn(
                      field.type === "list" && "min-h-32",
                      field.rtlHint && "urdu",
                      fieldError && "border-destructive"
                    )}
                  />
                ) : field.type === "boolean" ? (
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      id={`field-${field.name}`}
                      type="checkbox"
                      checked={Boolean(value)}
                      onChange={(e) =>
                        setValues((v) => ({ ...v, [field.name]: e.target.checked }))
                      }
                      disabled={disabled}
                      className="size-4 rounded border-input accent-primary"
                    />
                    <span className="text-sm text-muted-foreground">
                      {field.help ?? "Enabled"}
                    </span>
                  </label>
                ) : field.type === "select" ? (
                  <Select
                    id={`field-${field.name}`}
                    value={(value as string) ?? ""}
                    onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                    disabled={disabled}
                    required={field.required}
                    className={cn(fieldError && "border-destructive")}
                  >
                    <option value="">— Select —</option>
                    {field.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    id={`field-${field.name}`}
                    type={field.type === "number" ? "number" : field.type === "date" ? "datetime-local" : "text"}
                    value={
                      field.type === "date" && value
                        ? String(value).slice(0, 16)
                        : (value as string | number) ?? ""
                    }
                    onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                    placeholder={field.placeholder}
                    disabled={disabled}
                    required={field.required}
                    className={cn(field.rtlHint && "urdu", fieldError && "border-destructive")}
                  />
                )}

                {(fieldError || field.help) && field.type !== "boolean" && (
                  <p
                    className={cn(
                      "mt-1 text-xs",
                      fieldError ? "text-destructive" : "text-muted-foreground"
                    )}
                  >
                    {fieldError ?? field.help}
                  </p>
                )}
              </div>
            );
          })}

          {error && (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="gap-1.5">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Save
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function initialValues(fields: FieldDef[], record: Row | null): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const field of fields) {
    const raw = record?.[field.name];
    if (field.type === "boolean") {
      out[field.name] = raw ?? false;
    } else if (field.type === "list") {
      out[field.name] = Array.isArray(raw) ? raw : [];
    } else if (raw && typeof raw === "object" && "id" in (raw as object)) {
      out[field.name] = (raw as { id: string }).id;
    } else {
      out[field.name] = raw ?? "";
    }
  }
  return out;
}

/** Convert form state into the JSON body the API expects. */
function buildPayload(
  fields: FieldDef[],
  values: Record<string, unknown>,
  isNew: boolean
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};

  for (const field of fields) {
    if (!isNew && field.immutableAfterCreate) continue;
    const value = values[field.name];

    switch (field.type) {
      case "list": {
        const items =
          typeof value === "string"
            ? value.split("\n").map((s) => s.trim()).filter(Boolean)
            : Array.isArray(value)
              ? (value as string[])
              : [];
        payload[field.name] = items;
        break;
      }
      case "number": {
        if (value === "" || value === null || value === undefined) break;
        payload[field.name] = Number(value);
        break;
      }
      case "boolean":
        payload[field.name] = Boolean(value);
        break;
      case "date":
        payload[field.name] = value ? new Date(value as string).toISOString() : null;
        break;
      default: {
        if (value === "" && !field.required) {
          // Omit empty optional fields rather than sending "" and failing
          // validation on formats like email.
          if (!isNew) payload[field.name] = undefined;
          break;
        }
        payload[field.name] = value;
      }
    }
  }

  return Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== undefined));
}
