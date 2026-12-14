export type WageType = "none" | "percent" | "fixed" | "combined";
export type WageFixedBasis = "per_piece" | "per_gram";
export type ProfitBase = "subtotal" | "gold_value";
export type AdjustmentType = "none" | "fixed" | "percent" | "combined";
export type CoinType = "emami_full" | "bahar_full" | "half" | "quarter";

export const COIN_LABELS: Record<CoinType, string> = {
  emami_full: "تمام سکه امامی",
  bahar_full: "تمام سکه بهار آزادی",
  half: "نیم‌سکه",
  quarter: "ربع سکه",
};

/** Fully resolved inputs for the jewelry formula (no nulls, defaults already applied). */
export interface JewelryPriceInput {
  weightGrams: number;
  carat: number;
  ratePerGram: number;
  wageType: WageType;
  wagePercent: number;
  wageFixed: number;
  wageFixedBasis: WageFixedBasis;
  overhead: number;
  profitBase: ProfitBase;
  profitPercent: number;
  profitFixed: number;
  roundTo: number;
}

export interface JewelryPriceBreakdown {
  goldValue: number;
  wagePercentAmount: number;
  wageFixedAmount: number;
  totalWage: number;
  overhead: number;
  subtotal: number;
  profitBaseAmount: number;
  profitPercentAmount: number;
  profitFixed: number;
  totalProfit: number;
  priceBeforeTax: number;
  finalPrice: number;
}

export type PriceResult<T> =
  | { ok: true; breakdown: T; input: unknown }
  | { ok: false; errors: string[] };

/**
 * Per-product pricing fields. `null`/`undefined` means "use store default";
 * an explicit 0 means "intentionally zero" (same rule as the WordPress plugin).
 */
export interface ProductPricingFields {
  weightGrams?: number | null;
  carat?: number | null;
  wageType?: WageType | null;
  wagePercent?: number | null;
  wageFixed?: number | null;
  wageFixedBasis?: WageFixedBasis | null;
  overhead?: number | null;
  profitBase?: ProfitBase | null;
  profitPercent?: number | null;
  profitFixed?: number | null;
}

export interface StorePricingDefaults {
  wageType: WageType;
  wagePercent: number;
  wageFixed: number;
  overhead: number;
  profitBase: ProfitBase;
  profitPercent: number;
  profitFixed: number;
  roundTo: number;
}

/** WordPress plugin defaults (Mehrava_Gold_Settings::get_defaults). */
export const DEFAULT_STORE_PRICING: StorePricingDefaults = {
  wageType: "percent",
  wagePercent: 7,
  wageFixed: 0,
  overhead: 0,
  profitBase: "subtotal",
  profitPercent: 0,
  profitFixed: 0,
  roundTo: 1000,
};
