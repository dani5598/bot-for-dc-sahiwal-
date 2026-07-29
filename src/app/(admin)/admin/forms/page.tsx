import type { Metadata } from "next";
import { FormsManager } from "./FormsManager";
import { getSession, can } from "@/lib/rbac";

export const metadata: Metadata = { title: "Downloadable Forms" };

export default async function FormsPage() {
  const session = await getSession();
  return <FormsManager canWrite={Boolean(session && can(session.role, "content.write"))} />;
}
