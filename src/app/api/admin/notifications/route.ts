import { prisma } from "@/lib/db";
import { audit, withPermission } from "@/lib/rbac";
import { pagination, parseBody } from "@/lib/http";
import { notificationCreateSchema } from "@/lib/admin/schemas";
import { queueNotification } from "@/lib/notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = withPermission("content.read", async (req) => {
  const url = new URL(req.url);
  const { take, skip } = pagination(url);
  const status = url.searchParams.get("status");
  const where = status ? { status: status as never } : {};

  const [items, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: { user: { select: { id: true, name: true } } },
    }),
    prisma.notification.count({ where }),
  ]);

  return Response.json({ items, total, take, skip });
});

/** Queue a notification. Delivery is handled by the configured provider. */
export const POST = withPermission("content.write", async (req, session) => {
  const { data, error } = await parseBody(req, notificationCreateSchema);
  if (error) return error;

  const notification = await queueNotification(data);

  await audit({
    action: "notification.queue",
    entity: "Notification",
    entityId: notification.id,
    metadata: { channel: data.channel, by: session.name },
    userId: session.sub,
  });

  return Response.json(notification, { status: 201 });
});
