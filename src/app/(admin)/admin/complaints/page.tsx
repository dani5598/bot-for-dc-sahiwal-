import type { Metadata } from "next";
import { ComplaintsBoard } from "./ComplaintsBoard";
import { getSession, can } from "@/lib/rbac";

export const metadata: Metadata = { title: "Complaints" };

export default async function ComplaintsPage() {
  const session = await getSession();
  return (
    <ComplaintsBoard canManage={Boolean(session && can(session.role, "complaints.manage"))} />
  );
}
