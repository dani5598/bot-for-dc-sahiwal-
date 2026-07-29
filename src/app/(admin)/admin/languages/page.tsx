import type { Metadata } from "next";
import { Languages } from "lucide-react";
import { SettingsEditor } from "../settings/SettingsEditor";
import { Card } from "@/components/ui/card";
import { LANGUAGES } from "@/lib/i18n/dictionaries";

export const metadata: Metadata = { title: "Language Management" };

export default function LanguagesPage() {
  return (
    <>
      <Card className="mb-6 p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Languages className="size-4 text-primary" /> Supported languages
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Interface text ships translated for all three languages. Content you enter —
          services, announcements, forms, emergency contacts — has its own Urdu and Punjabi
          fields in each module, so a citizen who switches language sees the department&apos;s
          own wording rather than a machine translation.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {LANGUAGES.map((l) => (
            <li key={l.code} className="rounded-xl border p-3">
              <p className="font-medium">{l.label}</p>
              <p className="text-sm text-muted-foreground">
                {l.native} · {l.code.toUpperCase()} · {l.dir.toUpperCase()}
              </p>
            </li>
          ))}
        </ul>
      </Card>

      <SettingsEditor
        title="Language Management"
        description="Which languages citizens can choose, and which one is selected by default."
        groups={["languages"]}
      />
    </>
  );
}
