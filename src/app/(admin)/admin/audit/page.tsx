import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Audit Log" };
export const dynamic = "force-dynamic";

export default async function AuditPage() {
  let items: Awaited<ReturnType<typeof loadAudit>> = [];
  let error: string | null = null;

  try {
    items = await loadAudit();
  } catch {
    error = "Could not read the audit log — check the database connection.";
  }

  return (
    <>
      <PageHeader
        title="Audit Log"
        description="Every administrative action, with the account and IP address that performed it. This log is append-only — it cannot be edited from the console."
      />

      {error && (
        <Card className="mb-4 border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Card>
      )}

      <Card className="overflow-hidden">
        {items.length === 0 && !error ? (
          <p className="p-12 text-center text-sm text-muted-foreground">
            No administrative actions recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-secondary/50">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">Action</th>
                  <th className="px-4 py-3 text-start font-medium">Entity</th>
                  <th className="px-4 py-3 text-start font-medium">By</th>
                  <th className="px-4 py-3 text-start font-medium">IP</th>
                  <th className="px-4 py-3 text-start font-medium">When</th>
                </tr>
              </thead>
              <tbody>
                {items.map((log) => (
                  <tr key={log.id} className="border-b last:border-0 hover:bg-secondary/30">
                    <td className="px-4 py-3">
                      <Badge className="font-mono text-[10px]">{log.action}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {log.entity ? (
                        <>
                          <span>{log.entity}</span>
                          {log.entityId && (
                            <span className="ms-1 font-mono text-[11px] text-muted-foreground">
                              {log.entityId.slice(0, 8)}…
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {log.user ? (
                        <>
                          <p>{log.user.name}</p>
                          <p className="text-[11px] text-muted-foreground">{log.user.role}</p>
                        </>
                      ) : (
                        <span className="text-muted-foreground">System</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {log.ipAddress ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

function loadAudit() {
  return prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    include: { user: { select: { name: true, role: true } } },
  });
}
