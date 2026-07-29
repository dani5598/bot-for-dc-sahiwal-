import { prisma } from "@/lib/db";
import { audit, withPermission } from "@/lib/rbac";
import { notFound, parseBody } from "@/lib/http";
import { complaintUpdateSchema } from "@/lib/admin/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export const GET = withPermission<[Ctx]>("complaints.manage", async (_req, _s, ctx) => {
  const { id } = await ctx.params;
  const complaint = await prisma.complaint.findUnique({
    where: { id },
    include: {
      attachments: true,
      user: { select: { id: true, name: true, phone: true, email: true } },
    },
  });
  if (!complaint) return notFound("Complaint not found.");
  return Response.json(complaint);
});

/** Update the status or the department a complaint is routed to. */
export const PATCH = withPermission<[Ctx]>("complaints.manage", async (req, session, ctx) => {
  const { id } = await ctx.params;
  const { data, error } = await parseBody(req, complaintUpdateSchema);
  if (error) return error;

  const existing = await prisma.complaint.findUnique({ where: { id }, select: { status: true } });
  if (!existing) return notFound("Complaint not found.");

  const complaint = await prisma.complaint.update({ where: { id }, data });

  await audit({
    action: "complaint.update",
    entity: "Complaint",
    entityId: id,
    metadata: { from: existing.status, to: complaint.status, by: session.name },
    userId: session.sub,
  });

  return Response.json(complaint);
});
