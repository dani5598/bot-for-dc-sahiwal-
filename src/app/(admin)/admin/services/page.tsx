import type { Metadata } from "next";
import { ServicesManager } from "./ServicesManager";
import { getSession, can } from "@/lib/rbac";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  const session = await getSession();

  let departments: { id: string; name: string }[] = [];
  try {
    departments = await prisma.department.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    });
  } catch {
    // Database unavailable — the manager still renders, with no department list.
  }

  return (
    <ServicesManager
      departments={departments}
      canWrite={Boolean(session && can(session.role, "content.write"))}
    />
  );
}
