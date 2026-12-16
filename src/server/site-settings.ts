/**
 * Storefront content settings (single row, id = 1) — read for every page, saved from the admin panel.
 */
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { parseStoredSiteSettings, type SiteSettings } from "@/lib/site-settings";

/** Settings for this request. eNamad falls back to ENAMAD_ID / ENAMAD_CODE when not set in the panel. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  // A settings problem must never take the storefront down: fall back to the defaults.
  const row = await prisma.siteSettings.findUnique({ where: { id: 1 } }).catch((err: unknown) => {
    console.error("[site-settings] read failed, using defaults:", err);
    return null;
  });
  const settings = parseStoredSiteSettings(row?.data);
  if (!settings.enamad.id || !settings.enamad.code) {
    const id = process.env.ENAMAD_ID?.trim() ?? "";
    const code = process.env.ENAMAD_CODE?.trim() ?? "";
    if (id && code) settings.enamad = { id, code };
  }
  return settings;
});

export async function saveSiteSettings(settings: SiteSettings, userId: number): Promise<void> {
  const data = settings as unknown as Prisma.InputJsonValue;
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: { data, updatedById: userId },
    create: { id: 1, data, updatedById: userId },
  });
}

/** What the panel edits: the stored values only (no env fallback), plus whether eNamad currently comes from env. */
export async function getSiteSettingsForAdmin(): Promise<{ settings: SiteSettings; enamadFromEnv: boolean }> {
  const row = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  const settings = parseStoredSiteSettings(row?.data);
  const stored = !!(settings.enamad.id && settings.enamad.code);
  const env = !!(process.env.ENAMAD_ID?.trim() && process.env.ENAMAD_CODE?.trim());
  return { settings, enamadFromEnv: !stored && env };
}
