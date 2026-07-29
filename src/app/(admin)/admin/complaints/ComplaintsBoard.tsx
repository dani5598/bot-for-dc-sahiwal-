"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";

const STATUSES = ["RECEIVED", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED", "REJECTED"] as const;

const STATUS_STYLES: Record<string, string> = {
  RECEIVED: "bg-secondary text-secondary-foreground",
  UNDER_REVIEW: "bg-accent/20 text-accent-foreground",
  IN_PROGRESS: "bg-primary/10 text-primary",
  RESOLVED: "bg-primary text-primary-foreground",
  REJECTED: "bg-destructive/10 text-destructive",
};

interface Complaint {
  id: string;
  reference: string;
  category: string;
  status: string;
  description: string;
  location: string | null;
  department: string | null;
  createdAt: string;
  user: { name: string; phone: string | null } | null;
}

export function ComplaintsBoard({ canManage }: { canManage: boolean }) {
  const [items, setItems] = useState<Complaint[]>([]);
  const [summary, setSummary] = useState<{ status: string; count: number }[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/complaints?take=100${filter ? `&status=${filter}` : ""}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Could not load complaints.");
      setItems(data.items ?? []);
      setSummary(data.summary ?? []);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateStatus(id: string, status: string) {
    const res = await fetch(`/api/admin/complaints/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not update this complaint.");
      return;
    }
    void load();
  }

  return (
    <>
      <PageHeader
        title="Complaints"
        description="Complaints registered through the assistant and the website. Route each one to the responsible department and keep the status current — citizens track progress with the reference number."
        action={
          <Select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-52"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </Select>
        }
      />

      {summary.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {summary.map((s) => (
            <Badge key={s.status} className={STATUS_STYLES[s.status]}>
              {s.status.replace("_", " ")}: {s.count}
            </Badge>
          ))}
        </div>
      )}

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
        ) : items.length === 0 ? (
          <p className="p-12 text-center text-sm text-muted-foreground">
            No complaints match this filter.
          </p>
        ) : (
          <ul className="divide-y">
            {items.map((c) => (
              <li key={c.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold">{c.reference}</span>
                      <Badge className="text-[10px]">{c.category.replace(/_/g, " ")}</Badge>
                      <Badge className={STATUS_STYLES[c.status]}>
                        {c.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm">{c.description}</p>
                    <p className="mt-1.5 flex flex-wrap gap-2 text-xs text-muted-foreground">
                      {c.location && <span>📍 {c.location}</span>}
                      {c.department && <span>🏛 {c.department}</span>}
                      {c.user?.name && <span>👤 {c.user.name}</span>}
                      <span>{formatDate(c.createdAt)}</span>
                    </p>
                  </div>

                  {canManage && (
                    <Select
                      value={c.status}
                      onChange={(e) => updateStatus(c.id, e.target.value)}
                      className="w-44 shrink-0"
                      aria-label={`Update status of ${c.reference}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace("_", " ")}
                        </option>
                      ))}
                    </Select>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
