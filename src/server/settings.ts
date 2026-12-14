/**
 * Store settings (single row, id = 1) mapped to the shapes the pricing and rate modules use.
 */
import { cache } from "react";
import type { StoreSettings } from "@prisma/client";
import { prisma } from "./db";
import type { ProviderUnit } from "./money";
import type { ProfitBase, StorePricingDefaults, WageType } from "./pricing/types";
import type { ProviderId, RateSettings } from "./rates/types";

/** Settings row for this request; created with schema defaults if missing. */
export const getStoreSettings = cache(
  (): Promise<StoreSettings> =>
    prisma.storeSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } })
);

export function toPricingDefaults(s: StoreSettings): StorePricingDefaults {
  return {
    wageType: s.defaultWageType.toLowerCase() as WageType,
    wagePercent: Number(s.defaultWagePercent),
    wageFixed: Number(s.defaultWageFixed),
    overhead: Number(s.defaultOverhead),
    profitBase: s.defaultProfitBase.toLowerCase() as ProfitBase,
    profitPercent: Number(s.defaultProfitPct),
    profitFixed: Number(s.defaultProfitFixed),
    roundTo: s.roundTo,
  };
}

const PROVIDERS: readonly ProviderId[] = ["oneapi", "talasanj"];
const UNITS: readonly ProviderUnit[] = ["toman", "rial", "unknown"];

export function toRateSettings(s: StoreSettings): RateSettings {
  return {
    rateMode: s.rateMode === "auto" ? "auto" : "manual",
    rateProvider: PROVIDERS.includes(s.rateProvider as ProviderId) ? (s.rateProvider as ProviderId) : "oneapi",
    providerUnit: UNITS.includes(s.providerUnit as ProviderUnit) ? (s.providerUnit as ProviderUnit) : "unknown",
    maxRateAgeMin: s.maxRateAgeMin,
  };
}
