/**
 * Live gold jewelry price engine.
 * Faithful port of Mehrava_Gold_Calculator (mehrava-live-gold/includes/pricing/class-mehrava-gold-calculator.php).
 *
 *   gold value  = weight × rate per gram (18k)
 *   wage        = percent of gold value | fixed (per piece or per gram) | both
 *   subtotal    = gold value + wage + overhead
 *   profit      = percent × (gold value | subtotal) + fixed profit
 *   final price = round(subtotal + profit, roundTo)
 */
import { isValidGoldRate, roundPrice } from "../money";
import {
  DEFAULT_STORE_PRICING,
  type JewelryPriceBreakdown,
  type JewelryPriceInput,
  type PriceResult,
  type ProductPricingFields,
  type StorePricingDefaults,
} from "./types";

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculateJewelryPrice(input: JewelryPriceInput): PriceResult<JewelryPriceBreakdown> {
  const errors: string[] = [];
  const {
    weightGrams,
    carat,
    ratePerGram,
    wageType,
    wagePercent,
    wageFixed,
    wageFixedBasis,
    overhead,
    profitBase,
    profitPercent,
    profitFixed,
    roundTo,
  } = input;

  if (!Number.isFinite(weightGrams) || weightGrams <= 0) errors.push("وزن معتبر نیست.");
  if (!isValidGoldRate(ratePerGram)) errors.push("نرخ معتبر نیست.");
  if (carat !== 18) {
    errors.push(`در نسخه جاری فقط عیار ۱۸ پشتیبانی می‌شود (عیار درخواست‌شده: ${carat}).`);
  }
  if (wagePercent < 0 || wageFixed < 0) errors.push("مقدار اجرت نمی‌تواند منفی باشد.");
  if (overhead < 0) errors.push("هزینه ساخت نمی‌تواند منفی باشد.");
  if (profitPercent < 0 || profitFixed < 0) errors.push("مقدار سود نمی‌تواند منفی باشد.");
  if (errors.length) return { ok: false, errors };

  // 1. gold value
  const goldValue = weightGrams * ratePerGram;

  // 2. wage
  let wagePercentAmount = 0;
  let wageFixedAmount = 0;
  if ((wageType === "percent" || wageType === "combined") && wagePercent > 0) {
    wagePercentAmount = goldValue * (wagePercent / 100);
  }
  if ((wageType === "fixed" || wageType === "combined") && wageFixed > 0) {
    wageFixedAmount = wageFixedBasis === "per_gram" ? wageFixed * weightGrams : wageFixed;
  }
  const totalWage = wagePercentAmount + wageFixedAmount;

  // 3. subtotal
  const subtotal = goldValue + totalWage + overhead;

  // 4. profit
  const profitBaseAmount = profitBase === "gold_value" ? goldValue : subtotal;
  const profitPercentAmount = profitPercent > 0 ? profitBaseAmount * (profitPercent / 100) : 0;
  const totalProfit = profitPercentAmount + profitFixed;

  // 5–6. final
  const priceBeforeTax = subtotal + totalProfit;
  const finalPrice = roundPrice(priceBeforeTax, roundTo);
  if (!(finalPrice > 0)) return { ok: false, errors: ["قیمت نهایی محاسبه‌شده معتبر نیست."] };

  return {
    ok: true,
    input,
    breakdown: {
      goldValue: round2(goldValue),
      wagePercentAmount: round2(wagePercentAmount),
      wageFixedAmount: round2(wageFixedAmount),
      totalWage: round2(totalWage),
      overhead: round2(overhead),
      subtotal: round2(subtotal),
      profitBaseAmount: round2(profitBaseAmount),
      profitPercentAmount: round2(profitPercentAmount),
      profitFixed: round2(profitFixed),
      totalProfit: round2(totalProfit),
      priceBeforeTax: round2(priceBeforeTax),
      finalPrice,
    },
  };
}

const pick = <T>(value: T | null | undefined, fallback: T): T =>
  value === null || value === undefined ? fallback : value;

/**
 * Merge product fields with store defaults (null = default, 0 = explicit zero)
 * and run the formula with the given rate. Mirrors calculate_for_product().
 */
export function priceJewelryProduct(
  product: ProductPricingFields,
  ratePerGram: number | null,
  defaults: StorePricingDefaults = DEFAULT_STORE_PRICING
): PriceResult<JewelryPriceBreakdown> {
  if (ratePerGram === null) return { ok: false, errors: ["نرخ طلا در دسترس نیست."] };
  if (product.weightGrams === null || product.weightGrams === undefined) {
    return { ok: false, errors: ["وزن معتبر نیست."] };
  }

  return calculateJewelryPrice({
    weightGrams: product.weightGrams,
    carat: pick(product.carat, 18),
    ratePerGram,
    wageType: pick(product.wageType, defaults.wageType),
    wagePercent: pick(product.wagePercent, defaults.wagePercent),
    wageFixed: pick(product.wageFixed, defaults.wageFixed),
    wageFixedBasis: pick(product.wageFixedBasis, "per_piece"),
    overhead: pick(product.overhead, defaults.overhead),
    profitBase: pick(product.profitBase, defaults.profitBase),
    profitPercent: pick(product.profitPercent, defaults.profitPercent),
    profitFixed: pick(product.profitFixed, defaults.profitFixed),
    roundTo: defaults.roundTo,
  });
}
