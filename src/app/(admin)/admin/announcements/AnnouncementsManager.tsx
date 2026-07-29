"use client";

import { ResourceManager, type FieldDef } from "@/components/admin/ResourceManager";
import { Badge } from "@/components/ui/badge";

const TYPE_STYLES: Record<string, string> = {
  EMERGENCY: "bg-destructive/10 text-destructive",
  PRESS_RELEASE: "bg-accent/20 text-accent-foreground",
  NOTICE: "bg-primary/10 text-primary",
  HOLIDAY: "bg-muted text-muted-foreground",
  GENERAL: "bg-secondary text-secondary-foreground",
};

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title (English)", type: "text", required: true },
  { name: "titleUr", label: "Title (Urdu)", type: "text", rtlHint: true },
  { name: "titlePa", label: "Title (Punjabi)", type: "text", rtlHint: true },
  { name: "body", label: "Body (English)", type: "textarea", required: true },
  { name: "bodyUr", label: "Body (Urdu)", type: "textarea", rtlHint: true },
  { name: "bodyPa", label: "Body (Punjabi)", type: "textarea", rtlHint: true },
  {
    name: "type",
    label: "Type",
    type: "select",
    inTable: true,
    required: true,
    options: [
      { value: "NOTICE", label: "Public notice" },
      { value: "PRESS_RELEASE", label: "Press release" },
      { value: "EMERGENCY", label: "Emergency alert" },
      { value: "HOLIDAY", label: "Holiday notice" },
      { value: "GENERAL", label: "General" },
    ],
    render: (value) => (
      <Badge className={TYPE_STYLES[String(value)] ?? TYPE_STYLES.GENERAL}>
        {String(value).replace("_", " ").toLowerCase()}
      </Badge>
    ),
  },
  {
    name: "scheduledAt",
    label: "Publish at",
    type: "date",
    help: "Leave blank to publish immediately. Set a future time to schedule.",
  },
  {
    name: "expiresAt",
    label: "Expires at",
    type: "date",
    help: "After this time the notice is hidden from citizens automatically.",
  },
  { name: "isPublished", label: "Published", type: "boolean", inTable: true },
  {
    name: "isPinned",
    label: "Pin to top",
    type: "boolean",
    inTable: true,
    help: "Pinned notices appear before all others",
  },
  {
    name: "isArchived",
    label: "Archived",
    type: "boolean",
    inTable: true,
    help: "Hidden from citizens but retained for the record",
  },
];

export function AnnouncementsManager({ canWrite }: { canWrite: boolean }) {
  return (
    <ResourceManager
      title="Announcements"
      description="Publish public notices, press releases, holiday notices and emergency alerts. Notices can be scheduled ahead of time, pinned to the top, given an expiry, or archived once they are no longer current."
      endpoint="/api/admin/announcements"
      fields={FIELDS}
      titleField="title"
      subtitleField="body"
      canWrite={canWrite}
    />
  );
}
