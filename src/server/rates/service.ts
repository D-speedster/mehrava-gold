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
const FETCH_SOURCE = "request";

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

async function fetchAndStore(settings: StoreSettings): Promise<void> {
  const { rateProvider: provider, providerUnit: unit } = toRateSettings(settings);
  const result = await fetchProviderRate({ provider, unit, token: providerToken(provider) });

  if (!result.ok || result.rateToman === null) {
    const error = result.ok ? "واحد ارائه‌دهنده تأیید نشده است (providerUnit = unknown)." : result.error;
    await prisma.rateFetchLog.create({ data: { provider, status: "error", error, source: FETCH_SOURCE } });
    return;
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
    prisma.rateFetchLog.create({ data: { provider, status: "success", source: FETCH_SOURCE } }),
  ]);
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

  inflight ??= fetchAndStore(settings).finally(() => {
    inflight = null;
  });
  await inflight;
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
