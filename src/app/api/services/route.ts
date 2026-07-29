import { prisma } from "@/lib/db";
import { SERVICES } from "@/data/services";
import { DEPARTMENTS } from "@/data/departments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public service catalogue, optionally filtered by department slug.
 * Falls back to the bundled catalogue when the database is unavailable so the
 * citizen-facing pages never render empty.
 */
export async function GET(req: Request) {
  const departmentSlug = new URL(req.url).searchParams.get("department");

  try {
    const services = await prisma.service.findMany({
      where: {
        isActive: true,
        ...(departmentSlug ? { department: { slug: departmentSlug } } : {}),
      },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: {
        department: { select: { slug: true, name: true, nameUr: true, namePa: true } },
      },
    });
    if (services.length) return Response.json({ services });
  } catch {
    // fall through to the bundled catalogue
  }

  const deptBySlug = new Map(DEPARTMENTS.map((d) => [d.slug, d]));
  const fallback = SERVICES.filter(
    (s) => !departmentSlug || s.departmentSlug === departmentSlug
  ).map((s) => {
    const dept = deptBySlug.get(s.departmentSlug);
    return {
      slug: s.slug,
      title: s.title,
      titleUr: s.titleUr,
      titlePa: s.titlePa,
      description: s.description,
      descriptionUr: s.descriptionUr,
      descriptionPa: s.descriptionPa,
      procedure: s.procedure,
      documents: s.documents,
      fee: s.fee,
      processingTime: s.processingTime,
      department: dept
        ? { slug: dept.slug, name: dept.name, nameUr: dept.nameUr, namePa: dept.namePa }
        : null,
    };
  });

  return Response.json({ services: fallback, source: "bundled" });
}
