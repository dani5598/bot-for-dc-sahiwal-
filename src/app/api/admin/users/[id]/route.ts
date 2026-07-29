import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { audit, withPermission } from "@/lib/rbac";
import { notFound, parseBody } from "@/lib/http";
import { userUpdateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const SAFE_FIELDS = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  language: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
} as const;

export const PATCH = withPermission<[Ctx]>("users.manage", async (req, session, ctx) => {
  const { id } = await ctx.params;
  const { data, error } = await parseBody(req, userUpdateSchema);
  if (error) return error;

  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!target) return notFound("User not found.");

  // A non-super-admin may neither modify a super admin nor promote anyone to it.
  if (session.role !== "SUPER_ADMIN" && (target.role === "SUPER_ADMIN" || data.role === "SUPER_ADMIN")) {
    return Response.json(
      { error: "Only a super administrator can manage super administrator accounts." },
      { status: 403 }
    );
  }
  // Guard against locking yourself out.
  if (target.id === session.sub && data.isActive === false) {
    return Response.json({ error: "You cannot deactivate your own account." }, { status: 400 });
  }

  const { password, ...rest } = data;
  const user = await prisma.user.update({
    where: { id },
    data: {
      ...rest,
      ...(password ? { passwordHash: await hashPassword(password) } : {}),
    },
    select: SAFE_FIELDS,
  });

  await audit({
    action: "user.update",
    entity: "User",
    entityId: id,
    metadata: { fields: Object.keys(data), by: session.name },
    userId: session.sub,
  });

  return Response.json(user);
});

export const DELETE = withPermission<[Ctx]>("users.manage", async (_req, session, ctx) => {
  const { id } = await ctx.params;
  if (id === session.sub) {
    return Response.json({ error: "You cannot delete your own account." }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!target) return notFound("User not found.");
  if (target.role === "SUPER_ADMIN" && session.role !== "SUPER_ADMIN") {
    return Response.json(
      { error: "Only a super administrator can remove a super administrator." },
      { status: 403 }
    );
  }

  // Deactivate rather than delete: audit trails and conversation history must
  // remain attributable after a member of staff leaves.
  await prisma.user.update({ where: { id }, data: { isActive: false } });

  await audit({
    action: "user.deactivate",
    entity: "User",
    entityId: id,
    metadata: { by: session.name },
    userId: session.sub,
  });

  return Response.json({ ok: true, deactivated: true });
});
