"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Save, Check } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface Setting {
  key: string;
  value: unknown;
  group: string;
  label: string | null;
  isDefault?: boolean;
}

const GROUP_TITLES: Record<string, string> = {
  general: "General",
  office: "Office details",
  ai: "Assistant behaviour",
  languages: "Languages",
  whatsapp: "WhatsApp",
  notifications: "Notifications",
};

/**
 * Settings form.
 *
 * Values are JSON, so the editor picks a control from the value's shape:
 * booleans get a checkbox, numbers a number field, strings a text field, and
 * objects/arrays a JSON textarea with validation on save.
 */
export function SettingsEditor({
  title,
  description,
  groups,
}: {
  title: string;
  description: string;
  groups: string[];
}) {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Could not load settings.");

      const relevant: Setting[] = (data.settings ?? []).filter((s: Setting) =>
        groups.includes(s.group)
      );
      setSettings(relevant);
      setValues(
        Object.fromEntries(
          relevant.map((s) => [
            s.key,
            typeof s.value === "object" && s.value !== null
              ? JSON.stringify(s.value, null, 2)
              : String(s.value ?? ""),
          ])
        )
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
    // groups is a literal array from the page; comparing by content avoids a
    // reload loop on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups.join(",")]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);

    const payload: { key: string; value: unknown; group: string; label?: string }[] = [];

    for (const setting of settings) {
      const raw = values[setting.key] ?? "";
      let parsed: unknown = raw;

      if (typeof setting.value === "boolean") {
        parsed = raw === "true";
      } else if (typeof setting.value === "number") {
        const n = Number(raw);
        if (Number.isNaN(n)) {
          setError(`"${setting.label ?? setting.key}" must be a number.`);
          setSaving(false);
          return;
        }
        parsed = n;
      } else if (typeof setting.value === "object" && setting.value !== null) {
        try {
          parsed = JSON.parse(raw);
        } catch {
          setError(`"${setting.label ?? setting.key}" is not valid JSON.`);
          setSaving(false);
          return;
        }
      }

      payload.push({
        key: setting.key,
        value: parsed,
        group: setting.group,
        label: setting.label ?? undefined,
      });
    }

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Could not save settings.");
      setSaved(true);
      void load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const byGroup = settings.reduce<Record<string, Setting[]>>((acc, s) => {
    (acc[s.group] ??= []).push(s);
    return acc;
  }, {});

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        action={
          <Button onClick={save} disabled={saving || loading} className="gap-1.5">
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : saved ? (
              <Check className="size-4" />
            ) : (
              <Save className="size-4" />
            )}
            {saved ? "Saved" : "Save changes"}
          </Button>
        }
      />

      {error && (
        <Card className="mb-4 border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Card>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Loading…
        </Card>
      ) : (
        <div className="space-y-4">
          {groups.map((group) => {
            const items = byGroup[group];
            if (!items?.length) return null;
            return (
              <Card key={group} className="p-5">
                <h2 className="mb-4 text-sm font-semibold">
                  {GROUP_TITLES[group] ?? group}
                </h2>
                <div className="space-y-4">
                  {items.map((setting) => (
                    <SettingField
                      key={setting.key}
                      setting={setting}
                      value={values[setting.key] ?? ""}
                      onChange={(v) => {
                        setValues((prev) => ({ ...prev, [setting.key]: v }));
                        setSaved(false);
                      }}
                    />
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}

function SettingField({
  setting,
  value,
  onChange,
}: {
  setting: Setting;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = `setting-${setting.key}`;
  const isBool = typeof setting.value === "boolean";
  const isObject = typeof setting.value === "object" && setting.value !== null;
  const isNumber = typeof setting.value === "number";

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-2 text-sm font-medium">
        {setting.label ?? setting.key}
        {setting.isDefault && (
          <Badge className="text-[10px] text-muted-foreground">default</Badge>
        )}
      </label>

      {isBool ? (
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            id={id}
            type="checkbox"
            checked={value === "true"}
            onChange={(e) => onChange(String(e.target.checked))}
            className="size-4 rounded border-input accent-primary"
          />
          <span className="text-sm text-muted-foreground">
            {value === "true" ? "Enabled" : "Disabled"}
          </span>
        </label>
      ) : isObject ? (
        <Textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-32 font-mono text-xs"
          spellCheck={false}
        />
      ) : (
        <Input
          id={id}
          type={isNumber ? "number" : "text"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      <p className="mt-1 font-mono text-[11px] text-muted-foreground">{setting.key}</p>
    </div>
  );
}
