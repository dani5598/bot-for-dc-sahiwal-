import { prisma } from "@/lib/db";
import { EMERGENCY_CONTACTS } from "@/data/emergency-contacts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public emergency and helpline directory. */
export async function GET(req: Request) {
  const category = new URL(req.url).searchParams.get("category");

  try {
    const contacts = await prisma.emergencyContact.findMany({
      where: { isActive: true, ...(category ? { category } : {}) },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    });
    if (contacts.length) return Response.json({ contacts });
  } catch {
    // fall through
  }

  const fallback = EMERGENCY_CONTACTS.filter((c) => !category || c.category === category).map(
    (c) => ({
      name: c.name,
      nameUr: c.nameUr,
      namePa: c.namePa,
      phone: c.phone,
      category: c.category,
      description: c.description,
      isFeatured: c.featured,
    })
  );
  return Response.json({ contacts: fallback, source: "bundled" });
}
