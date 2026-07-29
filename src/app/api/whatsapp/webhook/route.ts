import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/db";
import { generateAssistantReply } from "@/lib/ai";
import { shouldEscalate } from "@/lib/ai/system-prompt";
import { generateTicketId, detectLanguage } from "@/lib/utils";
import { rateLimit } from "@/lib/redis";
import { getSetting } from "@/lib/settings";
import {
  isWhatsAppConfigured,
  markWhatsAppRead,
  sendWhatsAppButtons,
  sendWhatsAppDocument,
  sendWhatsAppList,
  sendWhatsAppText,
} from "@/lib/whatsapp/client";
import {
  LANGUAGE_CONFIRMATION,
  SERVICE_PROMPTS,
  followUpButtons,
  languageButtons,
  mainMenu,
} from "@/lib/whatsapp/menus";
import type { Language } from "@/lib/i18n/dictionaries";
import { Language as PrismaLanguage } from "@prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** How many previous turns to replay as context for each new message. */
const HISTORY_TURNS = 10;

// ---------------------------------------------------------------------------
//  GET — webhook verification handshake
// ---------------------------------------------------------------------------

export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  const expected = process.env.WHATSAPP_VERIFY_TOKEN;
  if (mode === "subscribe" && expected && token === expected) {
    return new Response(challenge ?? "", { status: 200 });
  }
  return new Response("Verification failed", { status: 403 });
}

// ---------------------------------------------------------------------------
//  POST — inbound messages
// ---------------------------------------------------------------------------

export async function POST(req: Request) {
  const raw = await req.text();

  // Meta signs every delivery; reject anything that does not verify when an
  // app secret is configured.
  if (!verifySignature(req.headers.get("x-hub-signature-256"), raw)) {
    return new Response("Invalid signature", { status: 401 });
  }

  // Always acknowledge quickly — Meta retries on non-200, which would duplicate
  // replies. Processing happens after the response is composed.
  let payload: WhatsAppPayload | null = null;
  try {
    payload = JSON.parse(raw) as WhatsAppPayload;
  } catch {
    return new Response("ok", { status: 200 });
  }

  await handlePayload(payload).catch((e) =>
    console.error("[whatsapp] processing error:", e?.message ?? e)
  );

  return new Response("ok", { status: 200 });
}

function verifySignature(header: string | null, body: string): boolean {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret) return true; // not configured — accept (development)
  if (!header?.startsWith("sha256=")) return false;

  const expected = createHmac("sha256", secret).update(body).digest();
  const received = Buffer.from(header.slice("sha256=".length), "hex");
  return expected.length === received.length && timingSafeEqual(expected, received);
}

// ---------------------------------------------------------------------------
//  Message handling
// ---------------------------------------------------------------------------

interface WhatsAppPayload {
  entry?: {
    changes?: {
      value?: {
        messages?: InboundMessage[];
      };
    }[];
  }[];
}

interface InboundMessage {
  id: string;
  from: string;
  type: string;
  text?: { body: string };
  interactive?: {
    type: string;
    button_reply?: { id: string; title: string };
    list_reply?: { id: string; title: string };
  };
}

async function handlePayload(payload: WhatsAppPayload): Promise<void> {
  if (!isWhatsAppConfigured()) {
    console.warn("[whatsapp] received a message but the channel is not configured.");
    return;
  }
  if (!(await getSetting("whatsapp.enabled", false))) {
    console.warn("[whatsapp] channel is disabled in settings — ignoring inbound message.");
    return;
  }

  const messages =
    payload.entry?.flatMap((e) => e.changes?.flatMap((c) => c.value?.messages ?? []) ?? []) ?? [];

  for (const message of messages) {
    await handleMessage(message).catch((e) =>
      console.error("[whatsapp] message error:", e?.message ?? e)
    );
  }
}

async function handleMessage(message: InboundMessage): Promise<void> {
  const from = message.from;

  // Per-number throttle protects both the AI budget and the citizen from loops.
  const { allowed } = await rateLimit(`wa:${from}`, 20, 60);
  if (!allowed) return;

  void markWhatsAppRead(message.id);

  const conversation = await loadConversation(from);
  let lang = conversation.language.toLowerCase() as Language;

  const selectionId =
    message.interactive?.button_reply?.id ?? message.interactive?.list_reply?.id ?? null;
  const text = message.text?.body?.trim() ?? "";

  // --- Menu navigation ------------------------------------------------------
  if (selectionId) {
    if (selectionId.startsWith("lang:")) {
      lang = selectionId.slice(5) as Language;
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { language: lang.toUpperCase() as PrismaLanguage },
      });
      await sendWhatsAppText(from, LANGUAGE_CONFIRMATION[lang] ?? LANGUAGE_CONFIRMATION.en);
      await sendMainMenu(from, lang);
      return;
    }

    if (selectionId === "nav:menu") {
      await sendMainMenu(from, lang);
      return;
    }
    if (selectionId === "nav:lang") {
      await sendWhatsAppButtons(from, "Choose your language / زبان منتخب کریں", languageButtons());
      return;
    }
    if (selectionId === "nav:forms") {
      await sendForms(from, lang);
      return;
    }

    if (selectionId.startsWith("svc:")) {
      const prompt = SERVICE_PROMPTS[selectionId.slice(4)];
      if (prompt) {
        await answer(from, conversation.id, prompt, lang);
        return;
      }
    }
  }

  // --- Free text ------------------------------------------------------------
  if (!text) {
    await sendMainMenu(from, lang);
    return;
  }

  const lower = text.toLowerCase();
  if (["hi", "hello", "menu", "start", "salam", "assalam", "سلام", "مینو"].includes(lower)) {
    await sendMainMenu(from, lang);
    return;
  }

  // Follow the citizen's script if it differs from the stored preference.
  const detected = detectLanguage(text);
  if (detected !== "en" && detected !== lang) {
    lang = detected;
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { language: lang.toUpperCase() as PrismaLanguage },
    });
  }

  await answer(from, conversation.id, text, lang);
}

async function loadConversation(phone: string) {
  const reference = `WA-${phone}`;
  return prisma.conversation.upsert({
    where: { reference },
    update: { updatedAt: new Date() },
    create: {
      reference,
      channel: "whatsapp",
      channelUserId: phone,
      title: `WhatsApp · ${phone}`,
    },
    select: { id: true, language: true },
  });
}

async function sendMainMenu(to: string, lang: Language): Promise<void> {
  const menu = mainMenu(lang);
  const welcome = await getSetting<string>("whatsapp.welcomeMessage", menu.body);

  await sendWhatsAppList(to, {
    header: menu.header,
    body: lang === "en" ? welcome : menu.body,
    footer: menu.footer,
    buttonLabel: menu.button,
    sections: menu.sections,
  });
}

async function sendForms(to: string, lang: Language): Promise<void> {
  const forms = await prisma.downloadableForm.findMany({
    where: { isActive: true },
    orderBy: { title: "asc" },
    take: 5,
    select: { title: true, fileUrl: true, fileName: true },
  });

  if (!forms.length) {
    await sendWhatsAppText(
      to,
      lang === "en"
        ? "No forms have been published yet. Please collect the form you need from the facilitation desk at DC Office Sahiwal."
        : "ابھی کوئی فارم شائع نہیں کیا گیا۔ براہِ کرم مطلوبہ فارم ڈی سی آفس ساہیوال کے سہولت ڈیسک سے حاصل کریں۔"
    );
    return;
  }

  const base = process.env.APP_URL ?? "http://localhost:3000";
  for (const form of forms) {
    await sendWhatsAppDocument(to, new URL(form.fileUrl, base).toString(), form.fileName, form.title);
  }
}

/** Answer a question, persist the exchange, and offer follow-up buttons. */
async function answer(
  to: string,
  conversationId: string,
  question: string,
  lang: Language
): Promise<void> {
  const startedAt = Date.now();

  const history = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
    take: HISTORY_TURNS,
    select: { role: true, content: true },
  });

  const turns = history
    .reverse()
    .filter((m) => m.role !== "SYSTEM")
    .map((m) => ({
      role: m.role === "USER" ? ("user" as const) : ("assistant" as const),
      content: m.content,
    }));
  turns.push({ role: "user", content: question });

  await prisma.message.create({
    data: { conversationId, role: "USER", content: question },
  });

  let reply: string;
  try {
    reply = await generateAssistantReply(turns, { language: lang, channel: "whatsapp" });
  } catch (e) {
    console.error("[whatsapp] assistant error:", e);
    reply =
      lang === "en"
        ? "Sorry, I'm unable to answer right now. Please try again in a few minutes, or contact the Deputy Commissioner Office Sahiwal directly."
        : "معذرت، اس وقت جواب دینا ممکن نہیں۔ براہِ کرم چند منٹ بعد دوبارہ کوشش کریں یا ڈپٹی کمشنر آفس ساہیوال سے رابطہ کریں۔";
  }

  if (shouldEscalate(question)) {
    const ticket = generateTicketId();
    reply += `\n\n🎫 ${
      lang === "en"
        ? `Your request has been escalated to the DC Office Complaint Cell. Reference: *${ticket}*`
        : `آپ کی درخواست ڈی سی آفس شکایت سیل کو بھیج دی گئی ہے۔ ریفرنس: *${ticket}*`
    }`;
    await prisma.ticket.create({
      data: {
        reference: ticket,
        subject: "Escalated from WhatsApp",
        description: question,
        conversationId,
      },
    });
  }

  await prisma.message.create({
    data: {
      conversationId,
      role: "ASSISTANT",
      content: reply,
      responseMs: Date.now() - startedAt,
    },
  });

  await sendWhatsAppText(to, reply);
  await sendWhatsAppButtons(
    to,
    lang === "en" ? "Anything else?" : "کچھ اور معلوم کرنا ہے؟",
    followUpButtons(lang)
  );
}
