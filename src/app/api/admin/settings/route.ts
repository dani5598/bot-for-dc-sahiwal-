import { prisma } from "@/lib/db";
import { audit, withPermission } from "@/lib/rbac";
import { parseBody } from "@/lib/http";
import { settingsBulkSchema } from "@/lib/admin/schemas";
import { DEFAULT_SETTINGS } from "@/data/settings";
import { invalidateSettingsCache } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Application settings, grouped for the Settings and Language Management
 * screens. Missing keys fall back to the shipped defaults so a fresh install
 * shows a complete form.
 */
export const GET = withPermission("settings.manage", async (req) => {
  const group = new URL(req.url).searchParams.get("group");

  const stored = await prisma.setting.findMany({
    where: group ? { group } : {},
    orderBy: [{ group: "asc" }, { key: "asc" }],
  });
  const storedKeys = new Set(stored.map((s) => s.key));

  const defaults = DEFAULT_SETTINGS.filter(
    (d) => !storedKeys.has(d.key) && (!group || d.group === group)
  ).map((d) => ({
    key: d.key,
    value: d.value,
    group: d.group,
    label: d.label,
    updatedAt: null,
    isDefault: true,
  }));

  return Response.json({ settings: [...stored, ...defaults] });
});

/** Upsert one or more settings in a single request. */
export const PUT = withPermission("settings.manage", async (req, session) => {
  const { data, error } = await parseBody(req, settingsBulkSchema);
  if (error) return error;

  const results = await prisma.$transaction(
    data.settings.map((s) =>
      prisma.setting.upsert({
        where: { key: s.key },
        update: { value: s.value as never, group: s.group, label: s.label, updatedBy: session.sub },
        create: {
          key: s.key,
          value: s.value as never,
          group: s.group,
          label: s.label,
          updatedBy: session.sub,
        },
      })
    )
  );

  invalidateSettingsCache();

  await audit({
    action: "settings.update",
    entity: "Setting",
    metadata: { keys: data.settings.map((s) => s.key), by: session.name },
    userId: session.sub,
  });

  return Response.json({ settings: results });
});
