/**
 * Runtime settings resolved from the database, falling back to the shipped
 * defaults. Cached briefly so a setting read on a hot path (every WhatsApp
 * message, for example) does not become a query per request.
 */
import { prisma } from "@/lib/db";
import { DEFAULT_SETTINGS } from "@/data/settings";

const CACHE_TTL_MS = 60_000;

let cache: { values: Map<string, unknown>; at: number } | null = null;

export function invalidateSettingsCache(): void {
  cache = null;
}

async function loadSettings(): Promise<Map<string, unknown>> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.values;

  const values = new Map<string, unknown>(DEFAULT_SETTINGS.map((d) => [d.key, d.value]));
  try {
    const rows = await prisma.setting.findMany();
    for (const row of rows) values.set(row.key, row.value);
  } catch {
    // Database unavailable — the defaults above still give a usable app.
  }

  cache = { values, at: Date.now() };
  return values;
}

/** Read a single setting, typed by the caller, with a compile-time default. */
export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const values = await loadSettings();
  const value = values.get(key);
  return (value === undefined || value === null ? fallback : value) as T;
}

/** Read every setting in a group as a plain object. */
export async function getSettingGroup(group: string): Promise<Record<string, unknown>> {
  const values = await loadSettings();
  const keys = DEFAULT_SETTINGS.filter((d) => d.group === group).map((d) => d.key);
  return Object.fromEntries(keys.map((k) => [k, values.get(k)]));
}
