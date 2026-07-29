import type { Metadata } from "next";
import { SettingsEditor } from "./SettingsEditor";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <SettingsEditor
      title="Settings"
      description="Office details, assistant behaviour, WhatsApp and notification channels. These values are read at runtime — changes take effect within a minute without a redeploy."
      groups={["general", "office", "ai", "whatsapp", "notifications"]}
    />
  );
}
