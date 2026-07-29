import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { audit, withPermission } from "@/lib/rbac";
import { pagination, parseBody } from "@/lib/http";
import { userCreateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

export const GET = withPermission("users.manage", async (req) => {
  const url = new URL(req.url);
  const { take, skip } = pagination(url);
  const q = url.searchParams.get("q");
  const role = url.searchParams.get("role");

  const where = {
    ...(role ? { role: role as never } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { phone: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.user.findMany({ where, select: SAFE_FIELDS, orderBy: { createdAt: "desc" }, take, skip }),
    prisma.user.count({ where }),
  ]);

  return Response.json({ items, total, take, skip });
});

export const POST = withPermission("users.manage", async (req, session) => {
  const { data, error } = await parseBody(req, userCreateSchema);
  if (error) return error;

  // Only a SUPER_ADMIN may mint another SUPER_ADMIN.
  if (data.role === "SUPER_ADMIN" && session.role !== "SUPER_ADMIN") {
    return Response.json(
      { error: "Only a super administrator can create super administrator accounts." },
      { status: 403 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return Response.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role,
      language: data.language,
      passwordHash: await hashPassword(data.password),
    },
    select: SAFE_FIELDS,
  });

  await audit({
    action: "user.create",
    entity: "User",
    entityId: user.id,
    metadata: { role: user.role, by: session.name },
    userId: session.sub,
  });

  return Response.json(user, { status: 201 });
});
