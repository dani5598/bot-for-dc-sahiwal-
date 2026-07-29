import { prisma } from "@/lib/db";
import { notFound } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Records a download and redirects to the stored file. Counting downloads here
 * rather than on the client keeps the "most requested forms" analytic honest.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const form = await prisma.downloadableForm.findUnique({
      where: { id },
      select: { fileUrl: true, isActive: true },
    });
    if (!form || !form.isActive) return notFound("That form is not available.");

    await prisma.downloadableForm.update({
      where: { id },
      data: { downloadCount: { increment: 1 } },
    });

    return Response.redirect(new URL(form.fileUrl, process.env.APP_URL ?? "http://localhost:3000"), 302);
  } catch (e) {
    console.error("[forms/download] error:", e);
    return Response.json({ error: "The download could not be started." }, { status: 500 });
  }
}
