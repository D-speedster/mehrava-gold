/**
 * Rate validity rules — the gatekeeper for pricing and purchase.
 * Port of Mehrava_Gold_Rate_Store::get_valid_rate_for_purchase / get_rate_for_display
 * and Mehrava_Gold_Coin_Rate_Store::is_rate_fresh. All functions are pure.
 */
import { isValidGoldRate } from "../money";
import type { RateRecord, RateSettings } from "./types";

const maxAgeSec = (s: RateSettings) => Math.max(0, Math.trunc(s.maxRateAgeMin)) * 60;

/** Fresh = verified source time younger than maxRateAge. Unverified time is never fresh. */
export function isGoldRateFresh(rate: RateRecord, settings: RateSettings, nowSec: number): boolean {
  if (!rate.sourceTimeVerified || !rate.sourceTime) return false;
  return nowSec - rate.sourceTime < maxAgeSec(settings);
}

/**
 * Rate allowed for product pricing and checkout, or null.
 * - manual mode: only a valid manual rate younger than maxRateAge
 * - auto mode:   only a rate from the ACTIVE provider, with verified + fresh source time
 *                and (for One API) a confirmed unit
 */
export function selectPurchaseRate(
  latestAuto: RateRecord | null,
  latestManual: RateRecord | null,
  settings: RateSettings,
  nowSec: number
): RateRecord | null {
  if (settings.rateMode === "manual") {
    const m = latestManual;
    if (!m || !m.isManual || !isValidGoldRate(m.rate)) return null;
    const t = m.sourceTime ?? m.fetchedAt;
    if (!t || nowSec - t >= maxAgeSec(settings)) return null;
    return m;
  }

  const a = latestAuto;
  if (!a || a.isManual) return null;
  if (a.provider !== settings.rateProvider) return null;
  if (!a.sourceTimeVerified) return null;
  if (a.provider === "oneapi" && settings.providerUnit === "unknown") return null;
  if (!isValidGoldRate(a.rate)) return null;
  if (!isGoldRateFresh(a, settings, nowSec)) return null;
  return a;
}

export interface DisplayRate {
  rate: RateRecord;
  /** Expired for purchase — show with label «آخرین نرخ ثبت‌شده». */
  isStale: boolean;
}

/**
 * Rate for public display (header bar, product page).
 * Manual rates are always shown; auto rates only from the active provider with a confirmed unit.
 * Stale rates are still shown, but flagged.
 */
export function selectDisplayRate(
  latestAuto: RateRecord | null,
  latestManual: RateRecord | null,
  settings: RateSettings,
  nowSec: number
): DisplayRate | null {
  if (settings.rateMode === "manual") {
    const m = latestManual;
    if (!m || !isValidGoldRate(m.rate)) return null;
    const t = m.sourceTime ?? m.fetchedAt;
    return { rate: m, isStale: !t || nowSec - t >= maxAgeSec(settings) };
  }

  const a = latestAuto;
  if (!a || a.provider !== settings.rateProvider) return null;
  if (a.provider === "oneapi" && settings.providerUnit === "unknown") return null;
  if (!isValidGoldRate(a.rate)) return null;
  return { rate: a, isStale: !isGoldRateFresh(a, settings, nowSec) };
}

/** Coin rates: fresh by verified source time, falling back to fetch time (same as WP). */
export function isCoinRateFresh(rate: RateRecord | null, settings: RateSettings, nowSec: number): boolean {
  if (!rate) return false;
  const ref = rate.sourceTimeVerified && rate.sourceTime ? rate.sourceTime : rate.fetchedAt;
  if (!ref || ref <= 0) return false;
  return nowSec - ref < maxAgeSec(settings);
}
