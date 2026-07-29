import type { Metadata } from "next";
import { UsersManager } from "./UsersManager";
import { getSession } from "@/lib/rbac";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const session = await getSession();
  return <UsersManager currentRole={session?.role ?? "ADMIN"} currentUserId={session?.sub ?? ""} />;
}
