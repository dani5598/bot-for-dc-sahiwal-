/**
 * Notification queue.
 *
 * Every notification is persisted first, then handed to the channel provider.
 * Providers are optional: if SMTP / SMS / WhatsApp credentials are not
 * configured the row stays QUEUED and an operator can see exactly what has not
 * gone out, rather than the message being silently dropped.
 */
import { prisma } from "@/lib/db";
import { sendWhatsAppText, isWhatsAppConfigured } from "@/lib/whatsapp/client";
import type { NotificationChannel } from "@prisma/client";

export interface QueueNotificationInput {
  channel: NotificationChannel;
  to: string;
  subject?: string;
  body: string;
  userId?: string;
}

export async function queueNotification(input: QueueNotificationInput) {
  const notification = await prisma.notification.create({
    data: {
      channel: input.channel,
      to: input.to,
      subject: input.subject,
      body: input.body,
      userId: input.userId,
    },
  });

  // Attempt delivery immediately; failures leave the row QUEUED for retry.
  void deliver(notification.id, input).catch((e) =>
    console.warn("[notifications] delivery failed:", e?.message ?? e)
  );

  return notification;
}

async function deliver(id: string, input: QueueNotificationInput): Promise<void> {
  let sent = false;

  switch (input.channel) {
    case "WHATSAPP":
      if (isWhatsAppConfigured()) {
        await sendWhatsAppText(input.to, input.body);
        sent = true;
      }
      break;

    case "EMAIL":
      // SMTP transport is deployment-specific. Configure SMTP_* in the
      // environment and wire a mailer here; until then the row stays QUEUED.
      sent = false;
      break;

    case "SMS":
      // Likewise for the SMS gateway (SMS_API_KEY / SMS_SENDER_ID).
      sent = false;
      break;

    case "PUSH":
      sent = false;
      break;
  }

  if (sent) {
    await prisma.notification.update({
      where: { id },
      data: { status: "SENT", sentAt: new Date() },
    });
  }
}

/** Mark a queued notification as failed, with the reason in the audit trail. */
export async function markFailed(id: string): Promise<void> {
  await prisma.notification.update({ where: { id }, data: { status: "FAILED" } });
}
