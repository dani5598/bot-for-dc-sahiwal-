import type { Metadata } from "next";
import { AnnouncementsManager } from "./AnnouncementsManager";
import { getSession, can } from "@/lib/rbac";

export const metadata: Metadata = { title: "Announcements" };

export default async function AnnouncementsPage() {
  const session = await getSession();
  return (
    <AnnouncementsManager canWrite={Boolean(session && can(session.role, "content.write"))} />
  );
}
