/**
 * Gold-rate providers. Response parsing is pure (unit-tested); fetching is a thin wrapper.
 * Ported from mehrava-live-gold/includes/providers/class-mehrava-gold-provider-{oneapi,talasenj}.php
 */
import { MIN_COIN_RATE, isValidGoldRate, parseNumber, providerValueToToman, type ProviderUnit } from "../money";
import type { CoinType } from "../pricing/types";
import type { ParsedCoinRate, ProviderId, ProviderParseResult } from "./types";

const USER_AGENT = "MehravaGold/2.0";
const TIMEOUT_MS = 15_000;

const fail = (error: string): ProviderParseResult => ({ ok: false, error });

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function changePctOf(item: Record<string, unknown>): number {
  return parseNumber(item.change_pct) ?? 0;
}

/** Unix-seconds timestamp, accepted only if not in the future beyond `skewSec`. */
function verifiedUnix(value: unknown, nowSec: number, skewSec: number): number | null {
  const ts = Math.trunc(Math.abs(parseNumber(value) ?? 0));
  return ts > 0 && ts <= nowSec + skewSec ? ts : null;
}

function verifiedIso(value: unknown, nowSec: number, skewSec: number): number | null {
  if (typeof value !== "string" || !value) return null;
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) return null;
  const ts = Math.floor(ms / 1000);
  return ts > 0 && ts <= nowSec + skewSec ? ts : null;
}

// ───────────────────────── One API ─────────────────────────

export const ONEAPI_URL = "https://api.one-api.ir/currency/v1/navasan/gold";

/** bahar_full is not documented by One API — intentionally absent. bub_* fields are bubbles, never prices. */
const ONEAPI_COINS: Partial<Record<CoinType, string>> = {
  emami_full: "seke_emami",
  half: "nim_seke",
  quarter: "seke_robah",
};

export function parseOneApi(body: unknown, unit: ProviderUnit, nowSec: number): ProviderParseResult {
  if (!isObj(body)) return fail("پاسخ One API JSON معتبر نیست.");
  const status = body.status;
  if (!(status === true || status === 200 || status === "200")) {
    const detail = typeof body.message === "string" && body.message ? ` — ${body.message.slice(0, 200).replace(/[.\s]+$/, "")}` : "";
    return fail(`وضعیت پاسخ One API ناموفق است (status = ${String(status ?? "")})${detail}.`);
  }
  const result = body.result;
  if (!isObj(result)) return fail("فیلد result در پاسخ One API یافت نشد.");
  const item = result["18ayar"];
  if (!isObj(item)) return fail("فیلد result.18ayar در پاسخ یافت نشد.");
  if (item.value === undefined || item.value === null) {
    return fail("فیلد result.18ayar.value در پاسخ یافت نشد.");
  }

  const raw = parseNumber(item.value);
  if (raw === null || raw <= 0) return fail(`مقدار 18ayar.value = "${String(item.value)}" معتبر نیست.`);

  const rateToman = providerValueToToman(raw, unit);
  // With an unknown unit, validate the raw value so admins still see a sensible test result.
  if (!isValidGoldRate(rateToman ?? raw)) return fail("نرخ تبدیل‌شده معتبر نیست.");

  const sourceTime = verifiedUnix(item.date, nowSec, 300);

  const coins: ParsedCoinRate[] = [];
  if (unit !== "unknown") {
    for (const [coinType, key] of Object.entries(ONEAPI_COINS) as [CoinType, string][]) {
      const c = result[key];
      if (!isObj(c)) continue;
      const v = parseNumber(c.value);
      if (!v || v < MIN_COIN_RATE) continue; // keep previous rate (same as WP)
      const ts = verifiedUnix(c.date, nowSec, 300);
      coins.push({
        coinType,
        rate: providerValueToToman(v, unit)!,
        sourceTime: ts,
        sourceTimeVerified: ts !== null,
      });
    }
  }

  return {
    ok: true,
    rateToman,
    rawValue: raw,
    changePct: changePctOf(item),
    sourceTime,
    sourceTimeVerified: sourceTime !== null,
    coins,
  };
}

// ───────────────────────── Talasanj ─────────────────────────

export const TALASANJ_URL = "https://talasanj.info/api/v1/prices?unit=toman";
export const TALASANJ_ATTRIBUTION = { text: "قیمت‌ها از طلاسنج", url: "https://talasanj.info" };

const TALASANJ_COINS: Record<CoinType, string> = {
  emami_full: "coin_full",
  bahar_full: "coin_bahar",
  half: "coin_half",
  quarter: "coin_quarter",
};

export function parseTalasanj(body: unknown, nowSec: number): ProviderParseResult {
  if (!isObj(body)) return fail("پاسخ طلاسنج JSON معتبر نیست.");
  if (body.unit === undefined || body.unit === null) {
    return fail("فیلد unit در پاسخ وجود ندارد. درخواست باید با پارامتر unit=toman ارسال شود.");
  }
  if (body.unit !== "toman") return fail(`واحد پاسخ "${String(body.unit)}" است، نه "toman".`);

  const prices = body.prices;
  if (!isObj(prices)) return fail("فیلد prices در پاسخ یافت نشد.");
  const g = prices.gram18;
  if (!isObj(g)) return fail("فیلد prices.gram18 در پاسخ یافت نشد.");
  if (g.price === undefined || g.price === null) return fail("فیلد prices.gram18.price در پاسخ یافت نشد.");

  const rate = parseNumber(g.price);
  if (rate === null || !isValidGoldRate(rate)) {
    return fail(`نرخ gram18.price = "${String(g.price)}" معتبر نیست.`);
  }

  const sourceTime = verifiedIso(body.updated_at, nowSec, 60);

  const coins: ParsedCoinRate[] = [];
  for (const [coinType, key] of Object.entries(TALASANJ_COINS) as [CoinType, string][]) {
    const c = prices[key];
    if (!isObj(c)) continue;
    const v = parseNumber(c.price);
    if (!v || v < MIN_COIN_RATE) continue;
    const ts = verifiedIso(c.updated_at, nowSec, 60);
    coins.push({ coinType, rate: v, sourceTime: ts, sourceTimeVerified: ts !== null });
  }

  return {
    ok: true,
    rateToman: rate,
    rawValue: rate,
    changePct: changePctOf(g),
    sourceTime,
    sourceTimeVerified: sourceTime !== null,
    coins,
  };
}

// ───────────────────────── Fetch ─────────────────────────

export interface FetchOptions {
  provider: ProviderId;
  /** One API token (required) or Talasanj key (optional). Never put in the URL. */
  token?: string;
  unit: ProviderUnit;
  siteUrl?: string;
  fetchImpl?: typeof fetch;
}

export async function fetchProviderRate(opts: FetchOptions): Promise<ProviderParseResult> {
  const doFetch = opts.fetchImpl ?? fetch;
  const nowSec = () => Math.floor(Date.now() / 1000);
  const headers: Record<string, string> = { Accept: "application/json", "User-Agent": USER_AGENT };
  let url: string;

  if (opts.provider === "oneapi") {
    if (!opts.token) return fail("توکن One API تنظیم نشده است.");
    url = ONEAPI_URL;
    headers["one-api-token"] = opts.token;
  } else {
    url = TALASANJ_URL;
    headers["X-Client-Name"] = "Mehrava Live Gold";
    if (opts.siteUrl) headers["X-Client-Url"] = opts.siteUrl;
    if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await doFetch(url, { headers, signal: controller.signal, cache: "no-store" });
    if (!res.ok) return fail(`کد HTTP ${res.status} از ${opts.provider} دریافت شد.`);
    const body: unknown = await res.json();
    return opts.provider === "oneapi" ? parseOneApi(body, opts.unit, nowSec()) : parseTalasanj(body, nowSec());
  } catch (err) {
    return fail(err instanceof Error ? `خطا در اتصال: ${err.message}` : "خطا در اتصال به ارائه‌دهنده.");
  } finally {
    clearTimeout(timer);
  }
}
