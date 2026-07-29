/**
 * Analytics aggregation for the administration dashboard.
 *
 * Everything is computed from the operational tables (conversations, messages,
 * feedback, complaints, forms) so the numbers always reconcile with what staff
 * can see in the logs. `AnalyticsDaily` exists as an optional roll-up for long
 * retention; the live dashboard reads the source tables directly.
 */
import { prisma } from "@/lib/db";
import type { AnalyticsSummary, Language } from "@/types";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/** Stop-words excluded when ranking the most common citizen questions. */
const STOP_WORDS = new Set([
  "the", "and", "for", "you", "your", "how", "what", "where", "when", "can",
  "with", "from", "this", "that", "are", "not", "have", "has", "get", "got",
  "please", "need", "want", "about", "there", "will", "would", "should",
  "office", "sahiwal", "dc",
]);

export async function buildAnalyticsSummary(days = 30): Promise<AnalyticsSummary> {
  const to = new Date();
  const from = startOfDay(new Date(to.getTime() - (days - 1) * DAY_MS));
  const activeSince = new Date(to.getTime() - DAY_MS);

  const [
    conversations,
    messages,
    complaints,
    serviceRequests,
    whatsappMessages,
    citizens,
    activeConversations,
    feedbackAgg,
    responseAgg,
    languageGroups,
    formDownloads,
    recentUserMessages,
    dailyRows,
  ] = await Promise.all([
    prisma.conversation.count({ where: { createdAt: { gte: from } } }),
    prisma.message.count({ where: { createdAt: { gte: from } } }),
    prisma.complaint.count({ where: { createdAt: { gte: from } } }),
    prisma.serviceRequest.count({ where: { createdAt: { gte: from } } }),
    prisma.message.count({
      where: { createdAt: { gte: from }, conversation: { channel: "whatsapp" } },
    }),
    prisma.user.count({ where: { role: "CITIZEN", createdAt: { gte: from } } }),
    prisma.conversation.count({ where: { updatedAt: { gte: activeSince } } }),
    prisma.feedback.aggregate({
      where: { createdAt: { gte: from } },
      _avg: { rating: true },
      _count: { rating: true },
    }),
    prisma.message.aggregate({
      where: { createdAt: { gte: from }, role: "ASSISTANT", responseMs: { not: null } },
      _avg: { responseMs: true },
    }),
    prisma.conversation.groupBy({
      by: ["language"],
      where: { createdAt: { gte: from } },
      _count: { language: true },
    }),
    prisma.downloadableForm.findMany({
      where: { downloadCount: { gt: 0 } },
      orderBy: { downloadCount: "desc" },
      take: 8,
      select: { title: true, downloadCount: true },
    }),
    prisma.message.findMany({
      where: { createdAt: { gte: from }, role: "USER" },
      orderBy: { createdAt: "desc" },
      take: 1000,
      select: { content: true },
    }),
    prisma.conversation.findMany({
      where: { createdAt: { gte: from } },
      select: { createdAt: true, reference: true },
    }),
  ]);

  // --- Daily series ---------------------------------------------------------
  const dailyMap = new Map<string, { conversations: number; visitors: Set<string> }>();
  for (let i = 0; i < days; i++) {
    const key = startOfDay(new Date(from.getTime() + i * DAY_MS)).toISOString().slice(0, 10);
    dailyMap.set(key, { conversations: 0, visitors: new Set() });
  }
  for (const row of dailyRows) {
    const key = startOfDay(row.createdAt).toISOString().slice(0, 10);
    const bucket = dailyMap.get(key);
    if (bucket) {
      bucket.conversations += 1;
      bucket.visitors.add(row.reference);
    }
  }

  const messagesByDay = await prisma.message.groupBy({
    by: ["createdAt"],
    where: { createdAt: { gte: from } },
    _count: { _all: true },
  });
  const messageCounts = new Map<string, number>();
  for (const m of messagesByDay) {
    const key = startOfDay(m.createdAt).toISOString().slice(0, 10);
    messageCounts.set(key, (messageCounts.get(key) ?? 0) + m._count._all);
  }

  const daily = [...dailyMap.entries()].map(([date, v]) => ({
    date,
    conversations: v.conversations,
    visitors: v.visitors.size,
    messages: messageCounts.get(date) ?? 0,
  }));

  // --- Most common questions ------------------------------------------------
  const termCounts = new Map<string, number>();
  for (const m of recentUserMessages) {
    const seen = new Set<string>();
    for (const raw of m.content.toLowerCase().split(/[^a-z؀-ۿ]+/)) {
      const word = raw.trim();
      if (word.length < 4 || STOP_WORDS.has(word) || seen.has(word)) continue;
      seen.add(word);
      termCounts.set(word, (termCounts.get(word) ?? 0) + 1);
    }
  }
  const topQuestions = [...termCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([label, count]) => ({ label, count }));

  return {
    range: { from: from.toISOString(), to: to.toISOString() },
    totals: {
      conversations,
      messages,
      citizens,
      complaints,
      serviceRequests,
      whatsappMessages,
    },
    activeUsers: activeConversations,
    avgResponseMs: Math.round(responseAgg._avg.responseMs ?? 0),
    satisfaction: {
      average: Number((feedbackAgg._avg.rating ?? 0).toFixed(2)),
      responses: feedbackAgg._count.rating,
    },
    languageUsage: languageGroups.map((g) => ({
      language: g.language.toLowerCase() as Language,
      count: g._count.language,
    })),
    topServices: formDownloads.map((f) => ({ label: f.title, count: f.downloadCount })),
    topQuestions,
    daily,
  };
}

/**
 * Roll today's activity into `AnalyticsDaily`. Intended to be called from a
 * nightly cron so historical figures survive message-retention pruning.
 */
export async function rollUpToday(): Promise<void> {
  const date = startOfDay(new Date());
  const next = new Date(date.getTime() + DAY_MS);
  const range = { gte: date, lt: next };

  const [conversations, messages, complaints, serviceRequests, whatsappMessages, feedback, response, langs] =
    await Promise.all([
      prisma.conversation.count({ where: { createdAt: range } }),
      prisma.message.count({ where: { createdAt: range } }),
      prisma.complaint.count({ where: { createdAt: range } }),
      prisma.serviceRequest.count({ where: { createdAt: range } }),
      prisma.message.count({
        where: { createdAt: range, conversation: { channel: "whatsapp" } },
      }),
      prisma.feedback.aggregate({ where: { createdAt: range }, _avg: { rating: true } }),
      prisma.message.aggregate({
        where: { createdAt: range, role: "ASSISTANT", responseMs: { not: null } },
        _avg: { responseMs: true },
      }),
      prisma.conversation.groupBy({
        by: ["language"],
        where: { createdAt: range },
        _count: { language: true },
      }),
    ]);

  const byLang = (code: "EN" | "UR" | "PA") =>
    langs.find((l) => l.language === code)?._count.language ?? 0;

  const data = {
    visitors: conversations,
    conversations,
    messages,
    complaints,
    serviceRequests,
    whatsappMessages,
    avgResponseMs: Math.round(response._avg.responseMs ?? 0),
    satisfactionScore: Number((feedback._avg.rating ?? 0).toFixed(2)),
    languageEn: byLang("EN"),
    languageUr: byLang("UR"),
    languagePa: byLang("PA"),
  };

  await prisma.analyticsDaily.upsert({
    where: { date },
    update: data,
    create: { date, ...data },
  });
}
