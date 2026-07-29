import type { Metadata } from "next";
import { ResourceManager, type FieldDef } from "@/components/admin/ResourceManager";
import { getSession, can } from "@/lib/rbac";
import { KB_CATEGORIES } from "@/data/knowledge-base";

export const metadata: Metadata = { title: "Knowledge Base" };

const LANGUAGES = [
  { value: "EN", label: "English" },
  { value: "UR", label: "Urdu" },
  { value: "PA", label: "Punjabi" },
];

const FIELDS: FieldDef[] = [
  {
    name: "slug",
    label: "Reference key",
    type: "text",
    required: true,
    placeholder: "rev-domicile",
    help: "Lowercase letters, numbers and hyphens. Cannot be changed later.",
    immutableAfterCreate: true,
  },
  {
    name: "category",
    label: "Category",
    type: "select",
    required: true,
    inTable: true,
    options: KB_CATEGORIES.map((c) => ({ value: c, label: c })),
  },
  {
    name: "question",
    label: "Question",
    type: "text",
    required: true,
    placeholder: "How do I apply for a Domicile Certificate in Sahiwal?",
  },
  {
    name: "answer",
    label: "Answer",
    type: "textarea",
    required: true,
    help: "Write only what the department has verified. The assistant repeats this almost verbatim.",
  },
  {
    name: "keywords",
    label: "Keywords",
    type: "list",
    help: "One per line. These help the assistant match a citizen's wording to this entry.",
  },
  { name: "language", label: "Language", type: "select", options: LANGUAGES, inTable: true },
  {
    name: "isFaq",
    label: "Publish as a public FAQ",
    type: "boolean",
    inTable: true,
    help: "Also show this on the citizen-facing FAQ list",
  },
  { name: "isActive", label: "Active", type: "boolean", inTable: true, help: "Used by the assistant" },
  { name: "sortOrder", label: "Sort order", type: "number" },
];

export default async function KnowledgePage() {
  const session = await getSession();

  return (
    <ResourceManager
      title="Knowledge Base"
      description="Everything the assistant is allowed to say. If an answer is not here, the assistant tells the citizen it has no verified information and refers them to the DC Office — so completeness here directly determines how useful the assistant is."
      endpoint="/api/admin/knowledge"
      fields={FIELDS}
      titleField="question"
      subtitleField="slug"
      emptyMessage="No knowledge entries yet. Run the seed or add your first entry."
      canWrite={Boolean(session && can(session.role, "content.write"))}
    />
  );
}
