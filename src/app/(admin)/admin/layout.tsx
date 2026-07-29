import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSession, permissionsFor } from "@/lib/rbac";
import { isAdminRole } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Administration", template: "%s · Administration" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();

  // Middleware already guards /admin; this is defence in depth for the case
  // where middleware is bypassed by a misconfigured proxy.
  if (!session || !isAdminRole(session.role)) redirect("/login?next=/admin");

  return (
    <AdminShell
      user={{ name: session.name, role: session.role }}
      permissions={permissionsFor(session.role)}
    >
      {children}
    </AdminShell>
  );
}
