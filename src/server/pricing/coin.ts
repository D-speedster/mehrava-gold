/**
 * Coin price engine — port of Mehrava_Gold_Coin_Calculator.
 * final = round(baseRate + fixed adjustment + baseRate × adjustment%, roundTo)
 * Note: coin tax is intentionally NOT applied (pending legal confirmation, as in WordPress).
 */
import { roundPrice } from "../money";
import { COIN_LABELS, type AdjustmentType, type CoinType, type PriceResult } from "./types";

export interface CoinPriceBreakdown {
  coinType: CoinType;
  coinLabel: string;
  baseRate: number;
  adjFixedAmount: number;
  adjPercentAmount: number;
  totalAdjustment: number;
  priceBeforeTax: number;
  finalPrice: number;
}

export interface CoinPriceInput {
  coinType: CoinType | null | undefined;
  baseRate: number | null;
  adjustmentType?: AdjustmentType;
  adjustmentFixed?: number | null;
  adjustmentPercent?: number | null;
  roundTo: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculateCoinPrice(input: CoinPriceInput): PriceResult<CoinPriceBreakdown> {
  const { coinType, baseRate, roundTo } = input;
  if (!coinType || !(coinType in COIN_LABELS)) {
    return { ok: false, errors: ["نوع سکه انتخاب نشده یا نامعتبر است."] };
  }
  const label = COIN_LABELS[coinType];
  if (baseRate === null || !(baseRate > 0)) {
    return { ok: false, errors: [`نرخ «${label}» در دسترس نیست یا منقضی شده.`] };
  }

  const type = input.adjustmentType ?? "none";
  const fixed = input.adjustmentFixed ?? 0;
  const pct = input.adjustmentPercent ?? 0;

  const adjFixedAmount = (type === "fixed" || type === "combined") && fixed > 0 ? fixed : 0;
  const adjPercentAmount =
    (type === "percent" || type === "combined") && pct > 0 ? baseRate * (pct / 100) : 0;
  const totalAdjustment = adjFixedAmount + adjPercentAmount;
  const priceBeforeTax = baseRate + totalAdjustment;

  return {
    ok: true,
    input,
    breakdown: {
      coinType,
      coinLabel: label,
      baseRate: round2(baseRate),
      adjFixedAmount: round2(adjFixedAmount),
      adjPercentAmount: round2(adjPercentAmount),
      totalAdjustment: round2(totalAdjustment),
      priceBeforeTax: round2(priceBeforeTax),
      finalPrice: roundPrice(priceBeforeTax, roundTo),
    },
  };
}
