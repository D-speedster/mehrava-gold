import { NextResponse } from "next/server";
import { formatJalaliShort, formatTomanFa, toPersianDigits } from "@/lib/persian";
import type { GoldRatePayload } from "@/types/product";

// Exact One-API endpoint & header from wp-content/plugins/mehrava-live-gold/includes/providers/class-mehrava-gold-provider-oneapi.php
const ONEAPI_URL = "https://api.one-api.ir/currency/v1/navasan/gold";
const CACHE_TTL_MS = 120 * 1000; // 2 minutes server cache
const MAX_FRESH_AGE_SEC = 120 * 60; // 120 minutes freshness threshold (mehrava_gold_max_rate_age)

let cachedPayload: GoldRatePayload | null = null;
let cachedAtMs = 0;

function getConfiguredUnit(): "toman" | "rial" | "unknown" {
  const unit = (process.env.MEHRAVA_GOLD_ONEAPI_UNIT ?? "toman").toLowerCase().trim();
  if (unit === "rial" || unit === "toman" || unit === "unknown") {
    return unit;
  }
  return "toman";
}

function buildPayload(
  rate: number,
  changePct: number | null,
  sourceTime: number | null,
  fetchedAt: number,
  isStale: boolean
): GoldRatePayload {
  let changeClass: GoldRatePayload["changeClass"] = "mgb-change-zero";
  let changeArrow: GoldRatePayload["changeArrow"] = "";
  let changeText = "";

  if (changePct !== null && !Number.isNaN(changePct)) {
    const absStr = toPersianDigits(Math.abs(changePct).toFixed(2));
    if (Math.abs(changePct) < 0.001) {
      changeClass = "mgb-change-zero";
      changeArrow = "";
      changeText = `${toPersianDigits("0.00")}٪`;
    } else if (changePct > 0) {
      changeClass = "mgb-change-up";
      changeArrow = "▲";
      changeText = `${absStr}٪`;
    } else {
      changeClass = "mgb-change-down";
      changeArrow = "▼";
      changeText = `${absStr}٪`;
    }
  }

  const ts = sourceTime ?? fetchedAt;
  const timeText = formatJalaliShort(ts);

  return {
    available: true,
    rate,
    priceFormatted: formatTomanFa(rate),
    changePct,
    changeText,
    changeClass,
    changeArrow,
    timeText,
    isStale,
    sourceTime,
    fetchedAt,
    providerName: "oneapi",
    attributionText: "One API",
    attributionUrl: "https://one-api.ir",
  };
}

function unavailablePayload(nowSec: number, message: string, fallbackText = "نرخ در دسترس نیست"): GoldRatePayload {
  return {
    available: false,
    rate: null,
    priceFormatted: fallbackText,
    changePct: null,
    changeText: "",
    changeClass: "mgb-change-zero",
    changeArrow: "",
    timeText: "",
    isStale: false,
    sourceTime: null,
    fetchedAt: nowSec,
    providerName: "oneapi",
    attributionText: "One API",
    attributionUrl: "https://one-api.ir",
    error: message,
  };
}

export async function GET() {
  const nowMs = Date.now();
  const nowSec = Math.floor(nowMs / 1000);

  const token = (
    process.env.MEHRAVA_GOLD_API_TOKEN ??
    process.env.ONE_API_TOKEN ??
    ""
  ).trim();

  if (!token) {
    return NextResponse.json(
      unavailablePayload(nowSec, "توکن One API (MEHRAVA_GOLD_API_TOKEN) تنظیم نشده است."),
      { status: 200 }
    );
  }

  const unit = getConfiguredUnit();
  if (unit === "unknown") {
    return NextResponse.json(
      unavailablePayload(nowSec, "واحد One API تأیید نشده است.", "واحد تأییدنشده"),
      { status: 200 }
    );
  }

  if (cachedPayload && cachedPayload.available && nowMs - cachedAtMs < CACHE_TTL_MS) {
    return NextResponse.json(cachedPayload, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000); // timeout => 15 in class-mehrava-gold-provider-oneapi.php

    const res = await fetch(ONEAPI_URL, {
      method: "GET",
      headers: {
        "one-api-token": token,
        Accept: "application/json",
        "User-Agent": "MehravaGold/1.0.7",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`One API کد HTTP ${res.status} برگرداند.`);
    }

    const body = await res.json();

    // status === true || status === 200 || status === '200'
    const statusOk =
      body?.status === true || body?.status === 200 || body?.status === "200";
    if (!statusOk) {
      throw new Error(
        `وضعیت پاسخ One API ناموفق است (status = ${String(body?.status ?? "")}).`
      );
    }

    const item18 = body?.result?.["18ayar"];
    if (!item18 || item18.value === undefined || item18.value === null) {
      throw new Error("فیلد result.18ayar.value در پاسخ یافت نشد.");
    }

    const rawValue = Number(String(item18.value).replace(/,/g, ""));
    if (!Number.isFinite(rawValue) || rawValue <= 0) {
      throw new Error("مقدار result.18ayar.value معتبر نیست.");
    }

    // Unit conversion: rial => / 10, toman => as-is
    const rate = unit === "rial" ? rawValue / 10 : rawValue;

    // Mehrava_Gold_Helpers::validate_rate() requires >= 100000
    if (!Number.isFinite(rate) || rate < 100000) {
      throw new Error("نرخ تبدیل‌شده معتبر نیست.");
    }

    let sourceTime: number | null = null;
    if (item18.date !== undefined && item18.date !== null) {
      const ts = Math.floor(Number(item18.date));
      if (Number.isFinite(ts) && ts > 0 && ts <= nowSec + 300) {
        sourceTime = ts;
      }
    }

    const changePct =
      item18.change_pct !== undefined && item18.change_pct !== null
        ? Number(item18.change_pct)
        : 0.0;

    const isStale =
      sourceTime !== null ? nowSec - sourceTime > MAX_FRESH_AGE_SEC : false;

    const payload = buildPayload(
      Math.round(rate),
      Number.isFinite(changePct) ? changePct : 0.0,
      sourceTime,
      nowSec,
      isStale
    );

    cachedPayload = payload;
    cachedAtMs = nowMs;

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
      },
    });
  } catch (err) {
    if (cachedPayload && cachedPayload.available) {
      return NextResponse.json(
        {
          ...cachedPayload,
          isStale: true,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      unavailablePayload(
        nowSec,
        err instanceof Error ? err.message : "خطا در اتصال به One API"
      ),
      { status: 200 }
    );
  }
}
