import { prisma } from "@/lib/db";
import { DEPARTMENTS } from "@/data/departments";

export const runtime = "nodejs";
// Read live rather than prerendering at build time, when no database is reachable.
export const dynamic = "force-dynamic";

/** Public directory of DC Office Sahiwal departments and sections. */
export async function GET() {
  try {
    const departments = await prisma.department.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        nameUr: true,
        namePa: true,
        description: true,
        headTitle: true,
        headName: true,
        phone: true,
        email: true,
        location: true,
        _count: { select: { services: true } },
      },
    });
    if (departments.length) return Response.json({ departments });
  } catch {
    // fall through
  }

  return Response.json({ departments: DEPARTMENTS, source: "bundled" });
}
