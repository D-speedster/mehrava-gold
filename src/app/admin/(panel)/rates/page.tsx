import type { Metadata } from "next";
import { FetchNowButton, ManualRateForm, RateSettingsForm } from "@/components/admin/RateForms";
import { PROVIDER_LABEL, RateStatus } from "@/components/admin/RateStatus";
import { formatJalaliShort, formatTomanFa, toPersianDigits } from "@/lib/persian";
import { prisma } from "@/server/db";
import { requirePanelUser } from "@/server/auth/session";
import { getGoldRates } from "@/server/rates/service";

export const metadata: Metadata = { title: "نرخ طلا" };

const HISTORY_SIZE = 8;
const toSec = (d: Date) => Math.floor(d.getTime() / 1000);
const SOURCE_LABEL: Record<string, string> = { request: "خودکار", manual: "دریافت فوری", cron: "زمان‌بندی", test: "تست" };

export default async function RatesPage() {
  const user = await requirePanelUser();
  const rates = await getGoldRates();
  const { settings } = rates;

  const [history, logs] = await Promise.all([
    prisma.goldRate.findMany({ orderBy: { fetchedAt: "desc" }, take: HISTORY_SIZE }),
    prisma.rateFetchLog.findMany({ orderBy: { createdAt: "desc" }, take: HISTORY_SIZE }),
  ]);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-heading-bold text-slate-900">نرخ طلا</h1>
        <p className="text-xs text-slate-500 mt-1">
          قیمت محصولات فقط با نرخ معتبر و تازه محاسبه می‌شود؛ در غیر این صورت «استعلام قیمت» نمایش داده می‌شود.
        </p>
      </div>

      <RateStatus rates={rates} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="admin-card p-5 space-y-3">
          <h2 className="font-heading-bold text-slate-900">ثبت نرخ دستی</h2>
          <p className="text-xs text-slate-500 leading-6">
            با ثبت نرخ، حالت نرخ «دستی» می‌شود و تا {toPersianDigits(settings.maxRateAgeMin)} دقیقه برای قیمت‌گذاری
            معتبر است. برای برگشت به دریافت خودکار، حالت را در تنظیمات روی «خودکار» بگذارید.
          </p>
          <ManualRateForm />
        </section>

        <section className="admin-card p-5 space-y-3">
          <h2 className="font-heading-bold text-slate-900">دریافت از ارائه‌دهنده</h2>
          <p className="text-xs text-slate-500 leading-6">
            در حالت خودکار نرخ هر {toPersianDigits(settings.fetchIntervalMin)} دقیقه دریافت می‌شود. با این دکمه
            همین حالا از {PROVIDER_LABEL[settings.rateProvider]} دریافت کنید؛ مثلاً برای بررسی اتصال بعد از شارژ حساب.
          </p>
          <FetchNowButton />
        </section>
      </div>

      <section className="admin-card p-5 space-y-4">
        <h2 className="font-heading-bold text-slate-900">تنظیمات نرخ</h2>
        <RateSettingsForm
          // Remount when settings change elsewhere (e.g. a manual rate switches the mode) so the form never shows stale values.
          key={settings.updatedAt.getTime()}
          canEdit={user.role === "ADMIN"}
          values={{
            rateMode: settings.rateMode,
            rateProvider: settings.rateProvider,
            providerUnit: settings.providerUnit,
            fetchIntervalMin: settings.fetchIntervalMin,
            maxRateAgeMin: settings.maxRateAgeMin,
          }}
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="admin-card overflow-hidden">
          <h2 className="font-heading-bold text-slate-900 px-5 pt-5 pb-3">آخرین نرخ‌های ثبت‌شده</h2>
          <table className="w-full text-xs">
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 && (
                <tr>
                  <td className="px-5 py-4 text-slate-500">هنوز نرخی ثبت نشده است.</td>
                </tr>
              )}
              {history.map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-2.5 font-medium text-slate-800">{formatTomanFa(Number(r.rate))}</td>
                  <td className="px-2 py-2.5 text-slate-500">{PROVIDER_LABEL[r.provider] ?? r.provider}</td>
                  <td className="px-5 py-2.5 text-slate-500 text-left">{formatJalaliShort(toSec(r.fetchedAt))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="admin-card overflow-hidden">
          <h2 className="font-heading-bold text-slate-900 px-5 pt-5 pb-3">گزارش دریافت از ارائه‌دهنده</h2>
          <table className="w-full text-xs">
            <tbody className="divide-y divide-slate-100">
              {logs.length === 0 && (
                <tr>
                  <td className="px-5 py-4 text-slate-500">هنوز دریافتی انجام نشده است.</td>
                </tr>
              )}
              {logs.map((l) => (
                <tr key={l.id} className="align-top">
                  <td className="px-5 py-2.5">
                    <span className={l.status === "success" ? "text-emerald-600" : "text-red-600"}>
                      {l.status === "success" ? "موفق" : "ناموفق"}
                    </span>
                    {l.error && <div className="text-slate-500 mt-0.5 break-words">{l.error}</div>}
                  </td>
                  <td className="px-2 py-2.5 text-slate-500 whitespace-nowrap">{SOURCE_LABEL[l.source] ?? l.source}</td>
                  <td className="px-5 py-2.5 text-slate-500 text-left whitespace-nowrap">
                    {formatJalaliShort(toSec(l.createdAt))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
