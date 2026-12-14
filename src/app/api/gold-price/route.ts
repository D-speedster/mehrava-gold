import { NextResponse } from "next/server";
import { formatJalaliShort, formatTomanFa, toPersianDigits } from "@/lib/persian";
import { getGoldRates } from "@/server/rates/service";
import { TALASANJ_ATTRIBUTION } from "@/server/rates/providers";
import type { RateProviderSource } from "@/server/rates/types";
import type { GoldRatePayload } from "@/types/product";

export const dynamic = "force-dynamic";

const ATTRIBUTION: Record<RateProviderSource, { text: string; url: string }> = {
  oneapi: { text: "One API", url: "https://one-api.ir" },
  talasanj: TALASANJ_ATTRIBUTION,
  manual: { text: "", url: "" },
};

function changeView(changePct: number | null): Pick<GoldRatePayload, "changeText" | "changeClass" | "changeArrow"> {
  if (changePct === null || Number.isNaN(changePct) || Math.abs(changePct) < 0.001) {
    return {
      changeText: changePct === null ? "" : `${toPersianDigits("0.00")}٪`,
      changeClass: "mgb-change-zero",
      changeArrow: "",
    };
  }
  const text = `${toPersianDigits(Math.abs(changePct).toFixed(2))}٪`;
  return changePct > 0
    ? { changeText: text, changeClass: "mgb-change-up", changeArrow: "▲" }
    : { changeText: text, changeClass: "mgb-change-down", changeArrow: "▼" };
}

export async function GET() {
  const nowSec = Math.floor(Date.now() / 1000);
  const { display, settings } = await getGoldRates();

  if (!display) {
    const payload: GoldRatePayload = {
      available: false,
      rate: null,
      priceFormatted: "نرخ در دسترس نیست",
      changePct: null,
      changeText: "",
      changeClass: "mgb-change-zero",
      changeArrow: "",
      timeText: "",
      isStale: false,
      sourceTime: null,
      fetchedAt: nowSec,
      providerName: settings.rateProvider,
      attributionText: "",
      attributionUrl: "",
    };
    return NextResponse.json(payload);
  }

  const { rate, isStale } = display;
  const attribution = ATTRIBUTION[rate.provider];
  const payload: GoldRatePayload = {
    available: true,
    rate: rate.rate,
    priceFormatted: formatTomanFa(rate.rate),
    changePct: rate.changePct,
    ...changeView(rate.changePct),
    timeText: formatJalaliShort(rate.sourceTime ?? rate.fetchedAt),
    isStale,
    sourceTime: rate.sourceTime,
    fetchedAt: rate.fetchedAt,
    providerName: rate.provider,
    attributionText: attribution.text,
    attributionUrl: attribution.url,
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
  });
}
