import { describe, expect, it } from "vitest";
import { calculateCoinPrice } from "@/server/pricing/coin";
import { calculateJewelryPrice, priceJewelryProduct } from "@/server/pricing/jewelry";
import { DEFAULT_STORE_PRICING, type JewelryPriceInput } from "@/server/pricing/types";
import { normalizeNumber, parseNumber, roundPrice } from "@/server/money";

const base: JewelryPriceInput = {
  weightGrams: 2.5,
  carat: 18,
  ratePerGram: 10_000_000,
  wageType: "percent",
  wagePercent: 10,
  wageFixed: 0,
  wageFixedBasis: "per_piece",
  overhead: 200_000,
  profitBase: "subtotal",
  profitPercent: 5,
  profitFixed: 0,
  roundTo: 0,
};

function ok<T>(r: { ok: true; breakdown: T } | { ok: false; errors: string[] }): T {
  if (!r.ok) throw new Error(r.errors.join(" | "));
  return r.breakdown;
}

describe("jewelry price — WordPress reference example (run_built_in_test)", () => {
  it("2.5g × 10,000,000, wage 10%, overhead 200,000, profit 5% = 29,085,000", () => {
    const b = ok(calculateJewelryPrice(base));
    expect(b.goldValue).toBe(25_000_000);
    expect(b.totalWage).toBe(2_500_000);
    expect(b.subtotal).toBe(27_700_000);
    expect(b.totalProfit).toBe(1_385_000);
    expect(b.finalPrice).toBe(29_085_000);
  });
});

describe("jewelry price — wage variants", () => {
  it("fixed wage per piece", () => {
    const b = ok(calculateJewelryPrice({ ...base, wageType: "fixed", wageFixed: 1_000_000 }));
    expect(b.totalWage).toBe(1_000_000);
  });

  it("fixed wage per gram multiplies by weight", () => {
    const b = ok(
      calculateJewelryPrice({ ...base, wageType: "fixed", wageFixed: 400_000, wageFixedBasis: "per_gram" })
    );
    expect(b.wageFixedAmount).toBe(1_000_000);
  });

  it("combined wage sums percent and fixed", () => {
    const b = ok(calculateJewelryPrice({ ...base, wageType: "combined", wageFixed: 300_000 }));
    expect(b.totalWage).toBe(2_800_000);
  });

  it("wage type none ignores wage values", () => {
    const b = ok(calculateJewelryPrice({ ...base, wageType: "none", wageFixed: 999 }));
    expect(b.totalWage).toBe(0);
  });
});

describe("jewelry price — profit and rounding", () => {
  it("profit on gold value only", () => {
    const b = ok(calculateJewelryPrice({ ...base, profitBase: "gold_value" }));
    expect(b.profitPercentAmount).toBe(1_250_000);
  });

  it("fixed profit is added on top of percent profit", () => {
    const b = ok(calculateJewelryPrice({ ...base, profitFixed: 15_000 }));
    expect(b.totalProfit).toBe(1_400_000);
  });

  it("rounds to nearest roundTo", () => {
    const b = ok(calculateJewelryPrice({ ...base, ratePerGram: 10_000_123, roundTo: 1000 }));
    expect(b.finalPrice % 1000).toBe(0);
    expect(Math.abs(b.finalPrice - b.priceBeforeTax)).toBeLessThanOrEqual(500);
  });
});

describe("jewelry price — validation", () => {
  it.each([
    [{ weightGrams: 0 }, "وزن"],
    [{ ratePerGram: 99_999 }, "نرخ"],
    [{ carat: 24 }, "عیار"],
    [{ wagePercent: -1 }, "اجرت"],
    [{ overhead: -1 }, "هزینه ساخت"],
    [{ profitPercent: -1 }, "سود"],
  ])("rejects %o", (patch, word) => {
    const r = calculateJewelryPrice({ ...base, ...patch });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.join(" ")).toContain(word);
  });
});

describe("priceJewelryProduct — null = store default, 0 = explicit zero", () => {
  it("null wage uses store default 7%", () => {
    const b = ok(priceJewelryProduct({ weightGrams: 1, wagePercent: null }, 10_000_000));
    expect(b.totalWage).toBe(700_000);
  });

  it("explicit 0 wage stays zero", () => {
    const b = ok(priceJewelryProduct({ weightGrams: 1, wagePercent: 0 }, 10_000_000));
    expect(b.totalWage).toBe(0);
  });

  it("uses store roundTo (1000)", () => {
    const b = ok(priceJewelryProduct({ weightGrams: 1.111 }, 10_000_003));
    expect(b.finalPrice % DEFAULT_STORE_PRICING.roundTo).toBe(0);
  });

  it("no rate → error", () => {
    expect(priceJewelryProduct({ weightGrams: 1 }, null).ok).toBe(false);
  });

  it("no weight → error (product must show «استعلام قیمت»)", () => {
    expect(priceJewelryProduct({ weightGrams: null }, 10_000_000).ok).toBe(false);
  });
});

describe("coin price", () => {
  it("combined adjustment", () => {
    const b = ok(
      calculateCoinPrice({
        coinType: "emami_full",
        baseRate: 100_000_000,
        adjustmentType: "combined",
        adjustmentFixed: 500_000,
        adjustmentPercent: 1,
        roundTo: 1000,
      })
    );
    expect(b.totalAdjustment).toBe(1_500_000);
    expect(b.finalPrice).toBe(101_500_000);
  });

  it("percent-only ignores fixed", () => {
    const b = ok(
      calculateCoinPrice({
        coinType: "half",
        baseRate: 50_000_000,
        adjustmentType: "percent",
        adjustmentFixed: 999_999,
        adjustmentPercent: 2,
        roundTo: 0,
      })
    );
    expect(b.finalPrice).toBe(51_000_000);
  });

  it("missing rate / invalid coin → error", () => {
    expect(calculateCoinPrice({ coinType: "quarter", baseRate: null, roundTo: 0 }).ok).toBe(false);
    expect(calculateCoinPrice({ coinType: null, baseRate: 1e8, roundTo: 0 }).ok).toBe(false);
  });
});

describe("money helpers", () => {
  it("normalizes Persian digits and separators", () => {
    expect(normalizeNumber("۲۴٬۴۹۵،۵۹۰")).toBe("24495590");
    expect(parseNumber("۲٫۵")).toBe(2.5);
    expect(parseNumber("abc")).toBeNull();
    expect(parseNumber(null)).toBeNull();
  });

  it("roundPrice matches WP semantics", () => {
    expect(roundPrice(1234.6, 0)).toBe(1235);
    expect(roundPrice(1234.6, 1)).toBe(1234.6);
    expect(roundPrice(1499, 1000)).toBe(1000);
    expect(roundPrice(1500, 1000)).toBe(2000);
  });
});
