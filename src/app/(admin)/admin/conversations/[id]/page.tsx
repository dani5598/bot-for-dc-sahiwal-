import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Bot, User } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Transcript" };
export const dynamic = "force-dynamic";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const conversation = await prisma.conversation
    .findUnique({
      where: { id },
      include: {
        messages: { orderBy: { createdAt: "asc" } },
        tickets: { select: { reference: true, status: true } },
        user: { select: { name: true, email: true } },
      },
    })
    .catch(() => null);

  if (!conversation) notFound();

  return (
    <>
      <PageHeader
        title={conversation.title ?? conversation.reference}
        description={`${conversation.reference} · ${conversation.channel} · ${conversation.language}`}
        action={
          <Link href="/admin/conversations">
            <Button variant="outline" className="gap-1.5">
              <ArrowLeft className="size-4" /> Back
            </Button>
          </Link>
        }
      />

      {conversation.tickets.length > 0 && (
        <Card className="mb-4 p-4">
          <p className="mb-2 text-sm font-medium">Escalation tickets</p>
          <div className="flex flex-wrap gap-2">
            {conversation.tickets.map((t) => (
              <Badge key={t.reference} className="bg-accent/20 text-accent-foreground">
                {t.reference} · {t.status}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-5">
        <div className="space-y-4">
          {conversation.messages.map((m) => {
            const isUser = m.role === "USER";
            return (
              <div key={m.id} className={cn("flex gap-3", isUser ? "" : "flex-row")}>
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full",
                    isUser ? "bg-secondary" : "bg-primary/10 text-primary"
                  )}
                >
                  {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-baseline gap-2">
                    <span className="text-xs font-medium">
                      {isUser ? "Citizen" : "Assistant"}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDate(m.createdAt)}
                    </span>
                    {m.responseMs != null && (
                      <span className="text-[11px] text-muted-foreground">
                        · {(m.responseMs / 1000).toFixed(1)}s
                      </span>
                    )}
                  </div>
                  <div
                    className={cn(
                      "whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm",
                      isUser ? "bg-secondary" : "bg-primary/5"
                    )}
                  >
                    {m.content}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}
