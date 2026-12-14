import { formatJalaliShort, formatTomanFa, toPersianDigits } from "@/lib/persian";
import type { GoldRates } from "@/server/rates/service";

export const PROVIDER_LABEL: Record<string, string> = { manual: "دستی", oneapi: "One API", talasanj: "طلاسنج" };

type Tone = "ok" | "warn" | "bad";
const TONE: Record<Tone, string> = {
  ok: "bg-emerald-50 text-emerald-700 border-emerald-100",
  warn: "bg-amber-50 text-amber-700 border-amber-100",
  bad: "bg-red-50 text-red-700 border-red-100",
};

/** Current gold rate and whether product prices are live. Server component. */
export function RateStatus({ rates }: { rates: GoldRates }) {
  const { display, purchase, settings } = rates;
  const rate = display?.rate;
  const refTime = rate ? rate.sourceTime ?? rate.fetchedAt : null;
  const validUntil = purchase && refTime ? refTime + settings.maxRateAgeMin * 60 : null;

  const [tone, note]: [Tone, string] = purchase
    ? ["ok", `قیمت محصولات فعال است${validUntil ? ` · معتبر تا ${formatJalaliShort(validUntil)}` : ""}`]
    : display
      ? ["warn", "نرخ منقضی یا تأییدنشده است؛ قیمت محصولات «استعلام» نمایش داده می‌شود."]
      : ["bad", "نرخی در دسترس نیست؛ قیمت محصولات «استعلام» نمایش داده می‌شود."];

  return (
    <div className="admin-card p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs text-slate-500">نرخ هر گرم طلای ۱۸ عیار</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{rate ? formatTomanFa(rate.rate) : "—"}</div>
          {rate && refTime && (
            <div className="text-xs text-slate-500 mt-1">
              منبع: {PROVIDER_LABEL[rate.provider] ?? rate.provider} · {formatJalaliShort(refTime)}
              {rate.changePct !== null && rate.provider !== "manual" && (
                <> · تغییر {toPersianDigits(rate.changePct.toFixed(2))}٪</>
              )}
            </div>
          )}
        </div>
        <span className="text-xs rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-600">
          حالت: {settings.rateMode === "auto" ? `خودکار (${PROVIDER_LABEL[settings.rateProvider]})` : "دستی"}
        </span>
      </div>
      <p className={`text-xs rounded-lg border px-3 py-2 ${TONE[tone]}`}>{note}</p>
    </div>
  );
}
