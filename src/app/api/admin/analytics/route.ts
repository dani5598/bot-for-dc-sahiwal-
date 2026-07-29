import { withPermission } from "@/lib/rbac";
import { buildAnalyticsSummary } from "@/lib/analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Dashboard analytics: daily users, most requested services, most common
 * questions, language usage, citizen satisfaction, average response time and
 * active users. `?days=` selects the window (7–90, default 30).
 */
export const GET = withPermission("analytics.read", async (req) => {
  const raw = Number(new URL(req.url).searchParams.get("days") ?? 30);
  const days = Math.min(Math.max(Number.isFinite(raw) ? raw : 30, 7), 90);

  try {
    const summary = await buildAnalyticsSummary(days);
    return Response.json(summary);
  } catch (e) {
    console.error("[analytics] aggregation failed:", e);
    return Response.json(
      { error: "Analytics are unavailable — check the database connection." },
      { status: 503 }
    );
  }
});
