"use client";

import { ResourceManager, type FieldDef } from "@/components/admin/ResourceManager";

export function ServicesManager({
  departments,
  canWrite,
}: {
  departments: { id: string; name: string }[];
  canWrite: boolean;
}) {
  const fields: FieldDef[] = [
    {
      name: "slug",
      label: "Reference key",
      type: "text",
      required: true,
      placeholder: "domicile-certificate",
      immutableAfterCreate: true,
      help: "Lowercase letters, numbers and hyphens. Cannot be changed later.",
    },
    { name: "title", label: "Title (English)", type: "text", required: true },
    { name: "titleUr", label: "Title (Urdu)", type: "text", rtlHint: true },
    { name: "titlePa", label: "Title (Punjabi)", type: "text", rtlHint: true },
    {
      name: "departmentId",
      label: "Department",
      type: "select",
      inTable: true,
      options: departments.map((d) => ({ value: d.id, label: d.name })),
    },
    { name: "description", label: "Description (English)", type: "textarea", required: true },
    { name: "descriptionUr", label: "Description (Urdu)", type: "textarea", rtlHint: true },
    { name: "descriptionPa", label: "Description (Punjabi)", type: "textarea", rtlHint: true },
    {
      name: "documents",
      label: "Required documents",
      type: "list",
      help: "One document per line.",
    },
    {
      name: "procedure",
      label: "Procedure",
      type: "textarea",
      help: "Numbered steps, one per line.",
    },
    {
      name: "fee",
      label: "Fee",
      type: "text",
      inTable: true,
      help: "Write the fee exactly as notified. If it is not confirmed, say so here rather than guessing.",
    },
    { name: "processingTime", label: "Processing time", type: "text", inTable: true },
    { name: "isActive", label: "Active", type: "boolean", inTable: true },
    { name: "sortOrder", label: "Sort order", type: "number" },
  ];

  return (
    <ResourceManager
      title="Services"
      description="The service catalogue citizens see: what each service is, which documents are required, the procedure, the fee and how long it takes. Fees and timelines are free text so they can be kept exactly in step with the current government notification."
      endpoint="/api/admin/services"
      fields={fields}
      titleField="title"
      subtitleField="description"
      canWrite={canWrite}
    />
  );
}
