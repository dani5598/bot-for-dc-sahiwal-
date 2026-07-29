import type { Metadata } from "next";
import { TrainingManager } from "./TrainingManager";
import { getSession, can } from "@/lib/rbac";
import { KB_CATEGORIES } from "@/data/knowledge-base";

export const metadata: Metadata = { title: "AI Training" };

export default async function TrainingPage() {
  const session = await getSession();
  return (
    <TrainingManager
      categories={[...KB_CATEGORIES]}
      canApprove={Boolean(session && can(session.role, "training.approve"))}
    />
  );
}
