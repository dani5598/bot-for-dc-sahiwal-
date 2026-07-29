import { NextRequest } from "next/server";
import { z } from "zod";
import { streamAssistantReply } from "@/lib/ai";
import { shouldEscalate } from "@/lib/ai/system-prompt";
import { generateTicketId } from "@/lib/utils";
import { rateLimit } from "@/lib/redis";
import { prisma } from "@/lib/db";
import { clientIp } from "@/lib/http";
import { getSession } from "@/lib/rbac";
import type { ChatStreamEvent } from "@/types";
import { Language as PrismaLanguage } from "@prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(50),
  conversationRef: z.string().max(64).optional(),
  language: z.enum(["en", "ur", "pa"]).optional(),
});

function sse(event: ChatStreamEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export async function POST(req: NextRequest) {
  // --- Rate limit (fails open when Redis is absent) -------------------------
  const ip = clientIp(req.headers);
  const { allowed } = await rateLimit(`chat:${ip}`, 30, 60);
  if (!allowed) {
    return Response.json(
      { error: "Too many requests. Please slow down and try again shortly." },
      { status: 429 }
    );
  }

  // --- Validate -------------------------------------------------------------
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  const { messages, conversationRef, language = "en" } = parsed.data;
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const escalate = lastUser ? shouldEscalate(lastUser.content) : false;
  const ticketId = escalate ? generateTicketId() : undefined;

  const session = await getSession();
  const userId = session?.role === "CITIZEN" ? session.sub : undefined;

  const encoder = new TextEncoder();
  const startedAt = Date.now();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let assistantText = "";
      try {
        for await (const chunk of streamAssistantReply(messages, {
          language,
          channel: "web",
        })) {
          assistantText += chunk;
          controller.enqueue(encoder.encode(sse({ type: "chunk", text: chunk })));
        }

        if (ticketId) {
          const note = escalationNote(ticketId, language);
          assistantText += note;
          controller.enqueue(encoder.encode(sse({ type: "chunk", text: note })));
        }

        controller.enqueue(encoder.encode(sse({ type: "done", ticketId })));
      } catch (err) {
        console.error("[chat] stream error:", err);
        const message =
          "Sorry, I'm having trouble responding right now. Please try again in a moment.";
        controller.enqueue(encoder.encode(sse({ type: "error", message })));
      } finally {
        controller.close();
      }

      // --- Best-effort persistence (skips silently if DB is unavailable) ----
      void persist({
        conversationRef,
        messages,
        assistantText,
        ticketId,
        language,
        userId,
        responseMs: Date.now() - startedAt,
      }).catch((e) => console.warn("[chat] persistence skipped:", e?.message ?? e));
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

function escalationNote(ticketId: string, language: "en" | "ur" | "pa"): string {
  if (language === "ur") {
    return `\n\n🎫 آپ کی درخواست ایک انسانی آپریٹر کو بھیج دی گئی ہے۔ ٹریکنگ نمبر **${ticketId}** محفوظ رکھیں۔`;
  }
  if (language === "pa") {
    return `\n\n🎫 تہاڈی درخواست اک انسانی آپریٹر نوں بھیج دتی گئی اے۔ ٹریکنگ نمبر **${ticketId}** سانبھ کے رکھو۔`;
  }
  return `\n\n🎫 I've escalated your request to a human operator at the DC Office Complaint Cell. Please keep reference **${ticketId}** for follow-up.`;
}

/** Store the exchange for chat history / analytics. Non-fatal on failure. */
async function persist(opts: {
  conversationRef?: string;
  messages: { role: "user" | "assistant"; content: string }[];
  assistantText: string;
  ticketId?: string;
  language: "en" | "ur" | "pa";
  userId?: string;
  responseMs: number;
}) {
  const { conversationRef, messages, assistantText, ticketId, language, userId, responseMs } =
    opts;
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const reference = conversationRef ?? `CONV-${Date.now().toString(36).toUpperCase()}`;
  const lang = language.toUpperCase() as PrismaLanguage;

  const conversation = await prisma.conversation.upsert({
    where: { reference },
    update: { updatedAt: new Date(), language: lang },
    create: {
      reference,
      title: lastUser?.content.slice(0, 80),
      language: lang,
      channel: "web",
      userId,
    },
  });

  if (lastUser) {
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "USER",
        content: lastUser.content,
      },
    });
  }
  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: "ASSISTANT",
      content: assistantText,
      responseMs,
    },
  });

  if (ticketId && lastUser) {
    await prisma.ticket.create({
      data: {
        reference: ticketId,
        subject: "Escalated from the AI Citizen Facilitation Assistant",
        description: lastUser.content,
        conversationId: conversation.id,
        userId,
      },
    });
  }
}
