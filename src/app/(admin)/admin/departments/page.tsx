import type { Metadata } from "next";
import { ResourceManager, type FieldDef } from "@/components/admin/ResourceManager";
import { getSession, can } from "@/lib/rbac";

export const metadata: Metadata = { title: "Departments" };

const FIELDS: FieldDef[] = [
  {
    name: "slug",
    label: "Reference key",
    type: "text",
    required: true,
    placeholder: "revenue",
    immutableAfterCreate: true,
    help: "Lowercase letters, numbers and hyphens. Cannot be changed later.",
  },
  { name: "name", label: "Name (English)", type: "text", required: true },
  { name: "nameUr", label: "Name (Urdu)", type: "text", rtlHint: true },
  { name: "namePa", label: "Name (Punjabi)", type: "text", rtlHint: true },
  { name: "description", label: "Description", type: "textarea" },
  {
    name: "headTitle",
    label: "Officer designation",
    type: "text",
    inTable: true,
    placeholder: "Assistant Commissioner (General)",
  },
  { name: "headName", label: "Officer name", type: "text" },
  {
    name: "phone",
    label: "Phone",
    type: "text",
    inTable: true,
    help: "Leave blank unless the number has been confirmed — the assistant will quote it to citizens.",
  },
  { name: "email", label: "Email", type: "text" },
  { name: "location", label: "Location", type: "text" },
  { name: "isActive", label: "Active", type: "boolean", inTable: true },
  { name: "sortOrder", label: "Sort order", type: "number" },
];

export default async function DepartmentsPage() {
  const session = await getSession();

  return (
    <ResourceManager
      title="Departments"
      description="Sections and offices of the Deputy Commissioner Office Sahiwal. Contact details entered here are shown to citizens, so only add numbers and addresses the department has confirmed."
      endpoint="/api/admin/departments"
      fields={FIELDS}
      titleField="name"
      subtitleField="description"
      canWrite={Boolean(session && can(session.role, "content.write"))}
    />
  );
}
