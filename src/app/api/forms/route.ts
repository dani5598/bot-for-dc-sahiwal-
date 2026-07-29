import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Downloadable application forms.
 *
 * Only forms an administrator has activated (i.e. whose PDF has been uploaded)
 * are exposed, so a citizen is never offered a broken download link.
 */
export async function GET(req: Request) {
  const category = new URL(req.url).searchParams.get("category");

  try {
    const forms = await prisma.downloadableForm.findMany({
      where: { isActive: true, ...(category ? { category } : {}) },
      orderBy: [{ category: "asc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        titleUr: true,
        titlePa: true,
        description: true,
        descriptionUr: true,
        fileUrl: true,
        fileName: true,
        mimeType: true,
        category: true,
        downloadCount: true,
      },
    });
    return Response.json({ forms });
  } catch (e) {
    console.warn("[forms] database unavailable:", (e as Error)?.message);
    return Response.json({ forms: [] });
  }
}
