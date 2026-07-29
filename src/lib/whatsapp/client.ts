/**
 * WhatsApp Cloud API client.
 *
 * Covers the message types the citizen facilitation flow needs: text, reply
 * buttons, list (rich) menus, documents, images and location. Every send is a
 * thin wrapper over the same POST so failures surface uniformly.
 */

const GRAPH_VERSION = "v21.0";

function phoneId(): string | undefined {
  return process.env.WHATSAPP_PHONE_ID;
}

function token(): string | undefined {
  return process.env.WHATSAPP_TOKEN;
}

export function isWhatsAppConfigured(): boolean {
  return Boolean(phoneId() && token());
}

interface SendResult {
  ok: boolean;
  id?: string;
  error?: string;
}

async function send(payload: Record<string, unknown>): Promise<SendResult> {
  if (!isWhatsAppConfigured()) {
    return { ok: false, error: "WhatsApp is not configured (WHATSAPP_PHONE_ID / WHATSAPP_TOKEN)." };
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${phoneId()}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messaging_product: "whatsapp", ...payload }),
      }
    );

    const json = (await res.json().catch(() => null)) as
      | { messages?: { id: string }[]; error?: { message: string } }
      | null;

    if (!res.ok) {
      const error = json?.error?.message ?? `WhatsApp API returned ${res.status}`;
      console.error("[whatsapp] send failed:", error);
      return { ok: false, error };
    }
    return { ok: true, id: json?.messages?.[0]?.id };
  } catch (e) {
    const error = (e as Error)?.message ?? "Network error";
    console.error("[whatsapp] send error:", error);
    return { ok: false, error };
  }
}

/** WhatsApp rejects bodies over 4096 characters; split on paragraph breaks. */
export function chunkMessage(text: string, limit = 3800): string[] {
  if (text.length <= limit) return [text];

  const chunks: string[] = [];
  let current = "";
  for (const paragraph of text.split("\n\n")) {
    if ((current + paragraph).length > limit) {
      if (current) chunks.push(current.trim());
      current = paragraph.slice(0, limit);
    } else {
      current += (current ? "\n\n" : "") + paragraph;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

export async function sendWhatsAppText(to: string, body: string): Promise<SendResult> {
  const parts = chunkMessage(body);
  let last: SendResult = { ok: true };
  for (const part of parts) {
    last = await send({
      to,
      type: "text",
      text: { preview_url: false, body: part },
    });
    if (!last.ok) break;
  }
  return last;
}

export interface ReplyButton {
  id: string;
  title: string; // max 20 characters
}

/** Up to three quick-reply buttons under a message. */
export async function sendWhatsAppButtons(
  to: string,
  body: string,
  buttons: ReplyButton[],
  footer?: string
): Promise<SendResult> {
  return send({
    to,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: body.slice(0, 1024) },
      ...(footer ? { footer: { text: footer.slice(0, 60) } } : {}),
      action: {
        buttons: buttons.slice(0, 3).map((b) => ({
          type: "reply",
          reply: { id: b.id, title: b.title.slice(0, 20) },
        })),
      },
    },
  });
}

export interface ListSection {
  title: string;
  rows: { id: string; title: string; description?: string }[];
}

/** A rich menu — up to ten rows across all sections. */
export async function sendWhatsAppList(
  to: string,
  opts: {
    header?: string;
    body: string;
    footer?: string;
    buttonLabel: string;
    sections: ListSection[];
  }
): Promise<SendResult> {
  return send({
    to,
    type: "interactive",
    interactive: {
      type: "list",
      ...(opts.header ? { header: { type: "text", text: opts.header.slice(0, 60) } } : {}),
      body: { text: opts.body.slice(0, 1024) },
      ...(opts.footer ? { footer: { text: opts.footer.slice(0, 60) } } : {}),
      action: {
        button: opts.buttonLabel.slice(0, 20),
        sections: opts.sections.map((s) => ({
          title: s.title.slice(0, 24),
          rows: s.rows.slice(0, 10).map((r) => ({
            id: r.id.slice(0, 200),
            title: r.title.slice(0, 24),
            ...(r.description ? { description: r.description.slice(0, 72) } : {}),
          })),
        })),
      },
    },
  });
}

export async function sendWhatsAppDocument(
  to: string,
  url: string,
  fileName: string,
  caption?: string
): Promise<SendResult> {
  return send({
    to,
    type: "document",
    document: { link: url, filename: fileName, ...(caption ? { caption } : {}) },
  });
}

export async function sendWhatsAppImage(
  to: string,
  url: string,
  caption?: string
): Promise<SendResult> {
  return send({
    to,
    type: "image",
    image: { link: url, ...(caption ? { caption } : {}) },
  });
}

export async function sendWhatsAppLocation(
  to: string,
  opts: { latitude: number; longitude: number; name?: string; address?: string }
): Promise<SendResult> {
  return send({
    to,
    type: "location",
    location: {
      latitude: opts.latitude,
      longitude: opts.longitude,
      ...(opts.name ? { name: opts.name } : {}),
      ...(opts.address ? { address: opts.address } : {}),
    },
  });
}

/** Mark an inbound message as read so the citizen sees the blue ticks. */
export async function markWhatsAppRead(messageId: string): Promise<SendResult> {
  return send({ status: "read", message_id: messageId });
}
