import Link from "next/link";
import type { Metadata } from "next";
import { MessageSquare, Smartphone, Globe } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Conversation Logs" };
export const dynamic = "force-dynamic";

const LANGUAGE_LABEL: Record<string, string> = { EN: "English", UR: "اردو", PA: "پنجابی" };

export default async function ConversationsPage({
  searchParams,
}: {
  searchParams: Promise<{ channel?: string }>;
}) {
  const { channel } = await searchParams;

  let conversations: Awaited<ReturnType<typeof loadConversations>> = [];
  let error: string | null = null;

  try {
    conversations = await loadConversations(channel);
  } catch {
    error = "Could not read conversation logs — check the database connection.";
  }

  return (
    <>
      <PageHeader
        title="Conversation Logs"
        description="Transcripts from the website and WhatsApp. Use these to spot questions the knowledge base does not answer well yet."
        action={
          <div className="flex gap-1.5">
            {[
              { value: undefined, label: "All" },
              { value: "web", label: "Web" },
              { value: "whatsapp", label: "WhatsApp" },
            ].map((f) => (
              <Link
                key={f.label}
                href={f.value ? `/admin/conversations?channel=${f.value}` : "/admin/conversations"}
                className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                  channel === f.value
                    ? "bg-primary font-medium text-primary-foreground"
                    : "bg-secondary hover:bg-secondary/70"
                }`}
              >
                {f.label}
              </Link>
            ))}
          </div>
        }
      />

      {error && (
        <Card className="border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Card>
      )}

      <Card className="overflow-hidden">
        {conversations.length === 0 && !error ? (
          <p className="p-12 text-center text-sm text-muted-foreground">
            No conversations recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-secondary/50">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">Conversation</th>
                  <th className="px-4 py-3 text-start font-medium">Channel</th>
                  <th className="px-4 py-3 text-start font-medium">Language</th>
                  <th className="px-4 py-3 text-start font-medium">Messages</th>
                  <th className="px-4 py-3 text-start font-medium">Last activity</th>
                </tr>
              </thead>
              <tbody>
                {conversations.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-secondary/30">
                    <td className="max-w-md px-4 py-3">
                      <Link
                        href={`/admin/conversations/${c.id}`}
                        className="font-medium hover:text-primary hover:underline"
                      >
                        {c.title ?? c.reference}
                      </Link>
                      <p className="text-xs text-muted-foreground">{c.reference}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className="gap-1">
                        {c.channel === "whatsapp" ? (
                          <Smartphone className="size-3" />
                        ) : (
                          <Globe className="size-3" />
                        )}
                        {c.channel}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">{LANGUAGE_LABEL[c.language] ?? c.language}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <MessageSquare className="size-3.5 text-muted-foreground" />
                        {c._count.messages}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(c.updatedAt)}</td>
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

function loadConversations(channel?: string) {
  return prisma.conversation.findMany({
    where: channel ? { channel } : {},
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: {
      id: true,
      reference: true,
      title: true,
      channel: true,
      language: true,
      updatedAt: true,
      _count: { select: { messages: true } },
    },
  });
}
