import { describe, expect, it } from "vitest";
import { isCoinRateFresh, selectDisplayRate, selectPurchaseRate } from "@/server/rates/policy";
import { parseOneApi, parseTalasanj } from "@/server/rates/providers";
import type { RateRecord, RateSettings } from "@/server/rates/types";

const NOW = 1_800_000_000;

const settings: RateSettings = {
  rateMode: "auto",
  rateProvider: "oneapi",
  providerUnit: "toman",
  maxRateAgeMin: 120,
};

const auto = (p: Partial<RateRecord> = {}): RateRecord => ({
  provider: "oneapi",
  rate: 24_000_000,
  changePct: 0.5,
  sourceTime: NOW - 600,
  sourceTimeVerified: true,
  isManual: false,
  fetchedAt: NOW - 60,
  ...p,
});

const manual = (p: Partial<RateRecord> = {}): RateRecord => ({
  provider: "manual",
  rate: 24_100_000,
  changePct: null,
  sourceTime: NOW - 600,
  sourceTimeVerified: true,
  isManual: true,
  fetchedAt: NOW - 600,
  ...p,
});

describe("selectPurchaseRate — auto mode", () => {
  it("accepts a fresh, verified rate from the active provider", () => {
    expect(selectPurchaseRate(auto(), null, settings, NOW)?.rate).toBe(24_000_000);
  });

  it("rejects a rate from another provider", () => {
    expect(selectPurchaseRate(auto({ provider: "talasanj" }), null, settings, NOW)).toBeNull();
  });

  it("rejects unverified source time", () => {
    expect(selectPurchaseRate(auto({ sourceTimeVerified: false }), null, settings, NOW)).toBeNull();
  });

  it("rejects One API with unknown unit", () => {
    expect(selectPurchaseRate(auto(), null, { ...settings, providerUnit: "unknown" }, NOW)).toBeNull();
  });

  it("rejects an expired rate (>= maxRateAge)", () => {
    expect(selectPurchaseRate(auto({ sourceTime: NOW - 120 * 60 }), null, settings, NOW)).toBeNull();
  });

  it("ignores manual rates in auto mode", () => {
    expect(selectPurchaseRate(null, manual(), settings, NOW)).toBeNull();
  });
});

describe("selectPurchaseRate — manual mode", () => {
  const m = { ...settings, rateMode: "manual" as const };

  it("accepts a recent manual rate", () => {
    expect(selectPurchaseRate(auto(), manual(), m, NOW)?.provider).toBe("manual");
  });

  it("rejects an old manual rate", () => {
    expect(selectPurchaseRate(null, manual({ sourceTime: NOW - 121 * 60 }), m, NOW)).toBeNull();
  });

  it("rejects an implausible manual rate", () => {
    expect(selectPurchaseRate(null, manual({ rate: 5000 }), m, NOW)).toBeNull();
  });
});

describe("selectDisplayRate", () => {
  it("shows a stale auto rate with the stale flag", () => {
    const r = selectDisplayRate(auto({ sourceTime: NOW - 5 * 3600 }), null, settings, NOW);
    expect(r?.isStale).toBe(true);
  });

  it("hides One API rate when unit is unconfirmed", () => {
    expect(selectDisplayRate(auto(), null, { ...settings, providerUnit: "unknown" }, NOW)).toBeNull();
  });

  it("shows manual rate in manual mode", () => {
    const r = selectDisplayRate(null, manual(), { ...settings, rateMode: "manual" }, NOW);
    expect(r?.isStale).toBe(false);
  });
});

describe("isCoinRateFresh", () => {
  it("falls back to fetch time when source time is unverified", () => {
    expect(isCoinRateFresh(auto({ sourceTimeVerified: false, fetchedAt: NOW - 60 }), settings, NOW)).toBe(true);
    expect(isCoinRateFresh(auto({ sourceTimeVerified: false, fetchedAt: NOW - 3 * 3600 }), settings, NOW)).toBe(false);
  });
});

describe("parseOneApi", () => {
  const body = {
    status: true,
    result: {
      "18ayar": { value: 244955900, date: NOW - 100, change_pct: "-0.12" },
      seke_emami: { value: 2510000000, date: NOW - 100 },
      nim_seke: { value: 10 }, // invalid → skipped
      bub_emami: { value: 99999999 },
    },
  };

  it("converts rial to toman and extracts coins", () => {
    const r = parseOneApi(body, "rial", NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.rateToman).toBe(24_495_590);
    expect(r.changePct).toBe(-0.12);
    expect(r.sourceTimeVerified).toBe(true);
    expect(r.coins).toEqual([
      { coinType: "emami_full", rate: 251_000_000, sourceTime: NOW - 100, sourceTimeVerified: true },
    ]);
  });

  it("includes the provider message on an error status (e.g. no credit)", () => {
    const r = parseOneApi({ status: 403, message: "insufficient credit" }, "toman", NOW);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error).toContain("403");
    expect(r.error).toContain("insufficient credit");
  });

  it("unknown unit → no usable toman rate and no coins", () => {
    const r = parseOneApi(body, "unknown", NOW);
    expect(r.ok && r.rateToman).toBeNull();
    expect(r.ok && r.coins.length).toBe(0);
  });

  it("future timestamp is not verified", () => {
    const r = parseOneApi(
      { status: 200, result: { "18ayar": { value: 24_000_000, date: NOW + 1000 } } },
      "toman",
      NOW
    );
    expect(r.ok && r.sourceTimeVerified).toBe(false);
  });

  it.each([
    [null],
    [{ status: false }],
    [{ status: true, result: {} }],
    [{ status: true, result: { "18ayar": { value: 0 } } }],
  ])("rejects malformed body %o", (b) => {
    expect(parseOneApi(b, "toman", NOW).ok).toBe(false);
  });
});

describe("parseTalasanj", () => {
  const iso = (sec: number) => new Date(sec * 1000).toISOString();
  const body = {
    updated_at: iso(NOW - 200),
    unit: "toman",
    prices: {
      gram18: { price: 24_413_639, change_pct: 0.03 },
      coin_full: { price: 251_000_000, updated_at: iso(NOW - 200) },
      coin_bahar: { price: 241_000_000 },
      coin_gerami: { price: 36_000_000 },
    },
  };

  it("parses rate, time and documented coins", () => {
    const r = parseTalasanj(body, NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.rateToman).toBe(24_413_639);
    expect(r.sourceTime).toBe(NOW - 200);
    expect(r.coins.map((c) => c.coinType)).toEqual(["emami_full", "bahar_full"]);
    expect(r.coins[1].sourceTimeVerified).toBe(false);
  });

  it("rejects non-toman unit or missing unit", () => {
    expect(parseTalasanj({ ...body, unit: "rial" }, NOW).ok).toBe(false);
    expect(parseTalasanj({ prices: body.prices }, NOW).ok).toBe(false);
  });
});
