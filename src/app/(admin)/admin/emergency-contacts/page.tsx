import type { Metadata } from "next";
import { ResourceManager, type FieldDef } from "@/components/admin/ResourceManager";
import { getSession, can } from "@/lib/rbac";

export const metadata: Metadata = { title: "Emergency Contacts" };

const FIELDS: FieldDef[] = [
  { name: "name", label: "Name (English)", type: "text", required: true },
  { name: "nameUr", label: "Name (Urdu)", type: "text", rtlHint: true },
  { name: "namePa", label: "Name (Punjabi)", type: "text", rtlHint: true },
  { name: "phone", label: "Phone number", type: "text", required: true, inTable: true },
  { name: "altPhone", label: "Alternate number", type: "text" },
  {
    name: "category",
    label: "Category",
    type: "select",
    required: true,
    inTable: true,
    options: [
      { value: "Emergency", label: "Emergency" },
      { value: "Health", label: "Health" },
      { value: "Administration", label: "Administration" },
      { value: "Utilities", label: "Utilities" },
    ],
  },
  { name: "description", label: "Description", type: "textarea" },
  {
    name: "isFeatured",
    label: "Show on homepage",
    type: "boolean",
    inTable: true,
    help: "Featured contacts appear in the homepage emergency strip",
  },
  { name: "isActive", label: "Active", type: "boolean", inTable: true },
  { name: "sortOrder", label: "Sort order", type: "number" },
];

export default async function EmergencyContactsPage() {
  const session = await getSession();

  return (
    <ResourceManager
      title="Emergency Contacts"
      description="Helplines shown to citizens on the homepage and quoted by the assistant. Verify every number before publishing — a wrong emergency number is worse than none."
      endpoint="/api/admin/emergency-contacts"
      fields={FIELDS}
      titleField="name"
      subtitleField="description"
      canWrite={Boolean(session && can(session.role, "content.write"))}
    />
  );
}
