import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  QUEUED: "bg-accent/20 text-accent-foreground",
  SENT: "bg-primary/10 text-primary",
  FAILED: "bg-destructive/10 text-destructive",
};

export default async function NotificationsPage() {
  let items: Awaited<ReturnType<typeof loadNotifications>> = [];
  let error: string | null = null;

  try {
    items = await loadNotifications();
  } catch {
    error = "Could not read notifications — check the database connection.";
  }

  const queued = items.filter((n) => n.status === "QUEUED").length;

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Messages queued for citizens and staff. A message stays queued until its channel is configured, so nothing is ever silently dropped."
      />

      {error && (
        <Card className="mb-4 border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Card>
      )}

      {queued > 0 && (
        <Card className="mb-4 flex items-center gap-3 border-accent/40 bg-accent/10 p-4">
          <Bell className="size-5 shrink-0 text-accent-foreground" />
          <p className="text-sm">
            <strong>{queued}</strong> notification(s) are waiting to be delivered. Configure the
            SMTP, SMS or WhatsApp credentials in the environment to enable sending.
          </p>
        </Card>
      )}

      <Card className="overflow-hidden">
        {items.length === 0 && !error ? (
          <p className="p-12 text-center text-sm text-muted-foreground">
            No notifications have been queued yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-secondary/50">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">Message</th>
                  <th className="px-4 py-3 text-start font-medium">Channel</th>
                  <th className="px-4 py-3 text-start font-medium">Recipient</th>
                  <th className="px-4 py-3 text-start font-medium">Status</th>
                  <th className="px-4 py-3 text-start font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {items.map((n) => (
                  <tr key={n.id} className="border-b last:border-0 hover:bg-secondary/30">
                    <td className="max-w-md px-4 py-3">
                      {n.subject && <p className="font-medium">{n.subject}</p>}
                      <p className="line-clamp-2 text-xs text-muted-foreground">{n.body}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className="text-[10px]">{n.channel}</Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{n.to}</td>
                    <td className="px-4 py-3">
                      <Badge className={STATUS_STYLES[n.status]}>{n.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(n.createdAt)}</td>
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

function loadNotifications() {
  return prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
}
