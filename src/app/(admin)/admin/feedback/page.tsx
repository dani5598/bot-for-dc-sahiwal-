import type { Metadata } from "next";
import { Star } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarList } from "@/components/admin/BarList";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Feedback" };
export const dynamic = "force-dynamic";

export default async function FeedbackPage() {
  let items: Awaited<ReturnType<typeof loadFeedback>> = [];
  let average = 0;
  let responses = 0;
  let distribution: { rating: number; count: number }[] = [];
  let error: string | null = null;

  try {
    const [rows, agg, grouped] = await Promise.all([
      loadFeedback(),
      prisma.feedback.aggregate({ _avg: { rating: true }, _count: { rating: true } }),
      prisma.feedback.groupBy({ by: ["rating"], _count: { rating: true } }),
    ]);
    items = rows;
    average = Number((agg._avg.rating ?? 0).toFixed(2));
    responses = agg._count.rating;
    distribution = [5, 4, 3, 2, 1].map((r) => ({
      rating: r,
      count: grouped.find((g) => g.rating === r)?._count.rating ?? 0,
    }));
  } catch {
    error = "Could not read feedback — check the database connection.";
  }

  return (
    <>
      <PageHeader
        title="Feedback"
        description="Citizen satisfaction ratings and comments. Low ratings usually point to a gap in the knowledge base rather than a fault in the assistant."
      />

      {error && (
        <Card className="border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Card>
      )}

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Average rating</p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums">
              {responses ? average : "—"}
            </span>
            {responses > 0 && <span className="text-sm text-muted-foreground">/ 5</span>}
          </p>
          <div className="mt-2 flex gap-0.5" aria-hidden>
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`size-4 ${
                  i <= Math.round(average) ? "fill-accent text-accent" : "text-muted-foreground/30"
                }`}
              />
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{responses} response(s)</p>
        </Card>

        <Card className="p-5 md:col-span-2">
          <h2 className="mb-4 text-sm font-semibold">Rating distribution</h2>
          <BarList
            items={distribution.map((d) => ({ label: `${d.rating} star`, count: d.count }))}
            emptyMessage="No ratings submitted yet."
          />
        </Card>
      </div>

      <Card className="overflow-hidden">
        {items.length === 0 && !error ? (
          <p className="p-12 text-center text-sm text-muted-foreground">
            No feedback submitted yet.
          </p>
        ) : (
          <ul className="divide-y">
            {items.map((f) => (
              <li key={f.id} className="flex gap-4 px-5 py-4">
                <div className="flex shrink-0 gap-0.5" aria-label={`${f.rating} out of 5`}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`size-3.5 ${
                        i <= f.rating ? "fill-accent text-accent" : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm">{f.comment || <em className="text-muted-foreground">No comment</em>}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge className="text-[10px]">{f.channel}</Badge>
                    <Badge className="text-[10px]">{f.language}</Badge>
                    <span>{f.user?.name ?? "Anonymous"}</span>
                    <span>·</span>
                    <span>{formatDate(f.createdAt)}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function loadFeedback() {
  return prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { name: true } } },
  });
}
