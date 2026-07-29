import type { Metadata } from "next";
import { MessagesSquare, Users, Star, Timer, FileText, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { BarList } from "@/components/admin/BarList";
import { Card } from "@/components/ui/card";
import { buildAnalyticsSummary } from "@/lib/analytics";
import type { AnalyticsSummary } from "@/types";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

const LANGUAGE_LABEL: Record<string, string> = { en: "English", ur: "Urdu", pa: "Punjabi" };

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const { days: daysParam } = await searchParams;
  const days = Math.min(Math.max(Number(daysParam) || 30, 7), 90);

  let summary: AnalyticsSummary | null = null;
  try {
    summary = await buildAnalyticsSummary(days);
  } catch {
    // handled below
  }

  if (!summary) {
    return (
      <>
        <PageHeader title="Analytics" description="Usage and service demand." />
        <Card className="border-destructive/40 bg-destructive/5 p-6 text-sm text-destructive">
          Analytics are unavailable — check the database connection.
        </Card>
      </>
    );
  }

  const maxDaily = Math.max(...summary.daily.map((d) => d.conversations), 1);
  const avgSeconds = summary.avgResponseMs ? (summary.avgResponseMs / 1000).toFixed(1) : "—";

  return (
    <>
      <PageHeader
        title="Analytics"
        description={`Citizen facilitation activity over the last ${days} days.`}
        action={
          <div className="flex gap-1.5">
            {[7, 30, 90].map((d) => (
              <a
                key={d}
                href={`/admin/analytics?days=${d}`}
                className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                  d === days
                    ? "bg-primary font-medium text-primary-foreground"
                    : "bg-secondary hover:bg-secondary/70"
                }`}
              >
                {d}d
              </a>
            ))}
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Conversations"
          value={summary.totals.conversations}
          hint={`${summary.totals.messages} messages exchanged`}
          icon={MessagesSquare}
        />
        <StatCard
          label="Active users"
          value={summary.activeUsers}
          hint="Active in the last 24 hours"
          icon={Users}
        />
        <StatCard
          label="Average response time"
          value={avgSeconds === "—" ? "—" : `${avgSeconds}s`}
          hint="Assistant generation time"
          icon={Timer}
        />
        <StatCard
          label="Citizen satisfaction"
          value={summary.satisfaction.responses ? `${summary.satisfaction.average} / 5` : "—"}
          hint={`${summary.satisfaction.responses} rating(s)`}
          icon={Star}
        />
        <StatCard
          label="WhatsApp messages"
          value={summary.totals.whatsappMessages}
          hint="Inbound and outbound"
          icon={FileText}
        />
        <StatCard
          label="Complaints"
          value={summary.totals.complaints}
          hint="Registered through the platform"
          icon={ShieldAlert}
        />
      </div>

      <Card className="mb-4 p-5">
        <h2 className="mb-4 text-sm font-semibold">Daily conversations</h2>
        <div
          className="flex h-40 items-end gap-px overflow-x-auto"
          role="img"
          aria-label={`Daily conversations over ${days} days`}
        >
          {summary.daily.map((d) => (
            <div
              key={d.date}
              className="group relative flex min-w-2 flex-1 items-end"
              title={`${d.date}: ${d.conversations} conversation(s), ${d.messages} message(s)`}
            >
              <div
                className="w-full rounded-t bg-primary/80 transition-colors group-hover:bg-primary"
                style={{ height: `${Math.max((d.conversations / maxDaily) * 100, 2)}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{summary.daily[0]?.date}</span>
          <span>{summary.daily[summary.daily.length - 1]?.date}</span>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">Most common question terms</h2>
          <BarList items={summary.topQuestions} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">Language usage</h2>
          <BarList
            items={summary.languageUsage.map((l) => ({
              label: LANGUAGE_LABEL[l.language] ?? l.language,
              count: l.count,
            }))}
          />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">Most requested forms</h2>
          <BarList items={summary.topServices} emptyMessage="No form downloads recorded yet." />
        </Card>
      </div>
    </>
  );
}
