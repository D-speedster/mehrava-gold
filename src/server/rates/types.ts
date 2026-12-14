import type { ProviderUnit } from "../money";
import type { CoinType } from "../pricing/types";

export type ProviderId = "oneapi" | "talasanj";
export type RateProviderSource = ProviderId | "manual";

/** A stored rate (one GoldRate / CoinRate row). Times are unix seconds. */
export interface RateRecord {
  provider: RateProviderSource;
  /** Toman. */
  rate: number;
  changePct: number | null;
  sourceTime: number | null;
  sourceTimeVerified: boolean;
  isManual: boolean;
  fetchedAt: number;
}

export interface RateSettings {
  rateMode: "manual" | "auto";
  rateProvider: ProviderId;
  /** Unit the One API account returns. Talasanj is always requested in toman. */
  providerUnit: ProviderUnit;
  maxRateAgeMin: number;
}

export interface ParsedCoinRate {
  coinType: CoinType;
  rate: number;
  sourceTime: number | null;
  sourceTimeVerified: boolean;
}

export type ProviderParseResult =
  | {
      ok: true;
      /** Toman per gram; null when the provider unit is not confirmed (raw value only for admin tests). */
      rateToman: number | null;
      rawValue: number;
      changePct: number;
      sourceTime: number | null;
      sourceTimeVerified: boolean;
      coins: ParsedCoinRate[];
    }
  | { ok: false; error: string };
