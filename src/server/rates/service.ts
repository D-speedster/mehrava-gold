/**
 * Gold rate service: the database is the source of truth.
 *
 * In auto mode the active provider is fetched on demand when the last attempt is older than
 * `fetchIntervalMin` (2 minutes after an error), stored in GoldRate / CoinRate, and logged in
 * RateFetchLog. Rate selection for display and purchase is done by the pure rules in ./policy.
 */
import { cache } from "react";
import type { CoinType as DbCoinType, GoldRate, StoreSettings } from "@prisma/client";
import { prisma } from "../db";
import { getStoreSettings, toRateSettings } from "../settings";
import { selectDisplayRate, selectPurchaseRate, type DisplayRate } from "./policy";
import { fetchProviderRate } from "./providers";
import type { ProviderId, RateProviderSource, RateRecord } from "./types";

const ERROR_RETRY_MIN = 2;

/** RateFetchLog.source: "request" = on-demand by a page view, "manual" = admin pressed «fetch now». */
type FetchSource = "request" | "manual";

const toSec = (d: Date) => Math.floor(d.getTime() / 1000);

function toRecord(row: GoldRate): RateRecord {
  return {
    provider: row.provider as RateProviderSource,
    rate: Number(row.rate),
    changePct: row.changePct,
    sourceTime: row.sourceTime ? toSec(row.sourceTime) : null,
    sourceTimeVerified: row.sourceTimeVerified,
    isManual: row.isManual,
    fetchedAt: toSec(row.fetchedAt),
  };
}

function providerToken(provider: ProviderId): string | undefined {
  const raw = provider === "oneapi" ? process.env.MEHRAVA_GOLD_API_TOKEN : process.env.TALASANJ_API_KEY;
  return raw?.trim() || undefined;
}

export interface FetchOutcome {
  ok: boolean;
  error?: string;
}

async function fetchAndStore(settings: StoreSettings, source: FetchSource): Promise<FetchOutcome> {
  const { rateProvider: provider, providerUnit: unit } = toRateSettings(settings);
  const result = await fetchProviderRate({ provider, unit, token: providerToken(provider) });

  if (!result.ok || result.rateToman === null) {
    const error = result.ok ? "واحد ارائه‌دهنده تأیید نشده است (providerUnit = unknown)." : result.error;
    await prisma.rateFetchLog.create({ data: { provider, status: "error", error, source } });
    return { ok: false, error };
  }

  const toDate = (sec: number | null) => (sec === null ? null : new Date(sec * 1000));
  await prisma.$transaction([
    prisma.goldRate.create({
      data: {
        provider,
        rate: BigInt(Math.round(result.rateToman)),
        changePct: result.changePct,
        sourceTime: toDate(result.sourceTime),
        sourceTimeVerified: result.sourceTimeVerified,
      },
    }),
    prisma.coinRate.createMany({
      data: result.coins.map((c) => ({
        coinType: c.coinType.toUpperCase() as DbCoinType,
        provider,
        rate: BigInt(Math.round(c.rate)),
        sourceTime: toDate(c.sourceTime),
        sourceTimeVerified: c.sourceTimeVerified,
      })),
    }),
    prisma.rateFetchLog.create({ data: { provider, status: "success", source } }),
  ]);
  return { ok: true };
}

/** One refresh at a time per server process. */
let inflight: Promise<void> | null = null;

async function refreshIfDue(settings: StoreSettings): Promise<void> {
  if (settings.rateMode !== "auto") return;

  const last = await prisma.rateFetchLog.findFirst({
    where: { provider: settings.rateProvider },
    orderBy: { createdAt: "desc" },
  });
  const waitMin = last?.status === "error" ? ERROR_RETRY_MIN : settings.fetchIntervalMin;
  if (last && Date.now() - last.createdAt.getTime() < waitMin * 60_000) return;

  inflight ??= fetchAndStore(settings, "request")
    .then(() => undefined)
    .finally(() => {
      inflight = null;
    });
  await inflight;
}

/** Fetch the active provider now, ignoring the fetch interval (admin «fetch now»). */
export async function refreshRateNow(settings: StoreSettings): Promise<FetchOutcome> {
  return fetchAndStore(settings, "manual");
}

/** Store a manual 18k rate (toman per gram) entered by a panel user. */
export async function recordManualRate(rate: number, userId: number): Promise<void> {
  const now = new Date();
  await prisma.goldRate.create({
    data: {
      provider: "manual",
      rate: BigInt(Math.round(rate)),
      sourceTime: now,
      sourceTimeVerified: true,
      isManual: true,
      setByUserId: userId,
      fetchedAt: now,
    },
  });
}

export interface GoldRates {
  settings: StoreSettings;
  /** Rate for the header bar and product pages; may be stale. */
  display: DisplayRate | null;
  /** Rate allowed for product prices and checkout. */
  purchase: RateRecord | null;
}

/** Current gold rates for this request. */
export const getGoldRates = cache(async (): Promise<GoldRates> => {
  const settings = await getStoreSettings();
  const rateSettings = toRateSettings(settings);

  try {
    await refreshIfDue(settings);
  } catch (err) {
    console.error("[rates] refresh failed:", err);
  }

  const [latestAuto, latestManual] = await Promise.all([
    prisma.goldRate.findFirst({
      where: { provider: rateSettings.rateProvider, isManual: false },
      orderBy: { fetchedAt: "desc" },
    }),
    prisma.goldRate.findFirst({ where: { isManual: true }, orderBy: { fetchedAt: "desc" } }),
  ]);

  const auto = latestAuto ? toRecord(latestAuto) : null;
  const manual = latestManual ? toRecord(latestManual) : null;
  const nowSec = Math.floor(Date.now() / 1000);

  return {
    settings,
    display: selectDisplayRate(auto, manual, rateSettings, nowSec),
    purchase: selectPurchaseRate(auto, manual, rateSettings, nowSec),
  };
});
