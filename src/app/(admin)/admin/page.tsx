import Link from "next/link";
import type { Metadata } from "next";
import {
  MessagesSquare,
  Users,
  Star,
  Timer,
  ShieldAlert,
  BookOpen,
  Megaphone,
  GraduationCap,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatCard } from "@/components/admin/StatCard";
import { BarList } from "@/components/admin/BarList";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buildAnalyticsSummary } from "@/lib/analytics";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/rbac";
import type { AnalyticsSummary } from "@/types";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const LANGUAGE_LABEL: Record<string, string> = {
  en: "English",
  ur: "Urdu",
  pa: "Punjabi",
};

export default async function AdminDashboard() {
  const session = await getSession();

  let summary: AnalyticsSummary | null = null;
  let pendingTraining = 0;
  let openComplaints = 0;
  let knowledgeCount = 0;

  try {
    [summary, pendingTraining, openComplaints, knowledgeCount] = await Promise.all([
      buildAnalyticsSummary(30),
      prisma.trainingDocument.count({ where: { status: "PENDING" } }),
      prisma.complaint.count({ where: { status: { in: ["RECEIVED", "UNDER_REVIEW"] } } }),
      prisma.knowledgeEntry.count({ where: { isActive: true } }),
    ]);
  } catch {
    // Rendered below as a connection notice rather than a crash.
  }

  if (!summary) {
    return (
      <>
        <PageHeader
          title={`Welcome, ${session?.name ?? "there"}`}
          description="Deputy Commissioner Office Sahiwal — administration console."
        />
        <Card className="border-destructive/40 bg-destructive/5 p-6">
          <h2 className="font-semibold text-destructive">Database unavailable</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The dashboard could not read from PostgreSQL. Check <code>DATABASE_URL</code>,
            run <code>npm run prisma:deploy</code>, then <code>npm run db:seed</code>.
          </p>
        </Card>
      </>
    );
  }

  const avgSeconds = summary.avgResponseMs ? (summary.avgResponseMs / 1000).toFixed(1) : "—";

  return (
    <>
      <PageHeader
        title={`Welcome, ${session?.name ?? "there"}`}
        description="Citizen facilitation activity over the last 30 days."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Conversations"
          value={summary.totals.conversations}
          hint={`${summary.totals.messages} messages`}
          icon={MessagesSquare}
        />
        <StatCard
          label="Active users"
          value={summary.activeUsers}
          hint="Conversations active in the last 24 hours"
          icon={Users}
        />
        <StatCard
          label="Citizen satisfaction"
          value={summary.satisfaction.responses ? `${summary.satisfaction.average} / 5` : "—"}
          hint={`${summary.satisfaction.responses} rating(s)`}
          icon={Star}
        />
        <StatCard
          label="Average response"
          value={avgSeconds === "—" ? "—" : `${avgSeconds}s`}
          hint="Assistant generation time"
          icon={Timer}
        />
      </div>

      {(pendingTraining > 0 || openComplaints > 0) && (
        <Card className="mb-6 p-5">
          <h2 className="mb-3 text-sm font-semibold">Needs your attention</h2>
          <div className="flex flex-wrap gap-3">
            {pendingTraining > 0 && (
              <Link href="/admin/training">
                <Badge className="gap-1.5 bg-accent/20 py-2 text-accent-foreground hover:bg-accent/30">
                  <GraduationCap className="size-4" />
                  {pendingTraining} training document(s) awaiting review
                  <ArrowRight className="size-3.5" />
                </Badge>
              </Link>
            )}
            {openComplaints > 0 && (
              <Link href="/admin/complaints">
                <Badge className="gap-1.5 bg-destructive/10 py-2 text-destructive hover:bg-destructive/20">
                  <ShieldAlert className="size-4" />
                  {openComplaints} open complaint(s)
                  <ArrowRight className="size-3.5" />
                </Badge>
              </Link>
            )}
          </div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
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
          <h2 className="mb-4 text-sm font-semibold">Most downloaded forms</h2>
          <BarList
            items={summary.topServices}
            emptyMessage="No form downloads recorded yet."
          />
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 text-sm font-semibold">Content health</h2>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-muted-foreground">
                <BookOpen className="size-4" /> Active knowledge entries
              </span>
              <span className="font-semibold tabular-nums">{knowledgeCount}</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-muted-foreground">
                <ShieldAlert className="size-4" /> Complaints (30 days)
              </span>
              <span className="font-semibold tabular-nums">{summary.totals.complaints}</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-muted-foreground">
                <MessagesSquare className="size-4" /> WhatsApp messages (30 days)
              </span>
              <span className="font-semibold tabular-nums">
                {summary.totals.whatsappMessages}
              </span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Megaphone className="size-4" /> New citizen accounts
              </span>
              <span className="font-semibold tabular-nums">{summary.totals.citizens}</span>
            </li>
          </ul>
        </Card>
      </div>
    </>
  );
}
