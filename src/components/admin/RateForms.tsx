"use client";

import { useActionState } from "react";
import { RefreshCw } from "lucide-react";
import { fetchRateNow, setManualRate, updateRateSettings } from "@/app/admin/(panel)/rates/actions";
import { FormMessage } from "./FormMessage";

export function ManualRateForm() {
  const [state, action, pending] = useActionState(setManualRate, null);
  return (
    <form action={action} className="space-y-3">
      <label className="block">
        <span className="block text-xs font-medium text-slate-600 mb-1.5">نرخ هر گرم طلای ۱۸ عیار (تومان)</span>
        <input name="rate" inputMode="numeric" required dir="ltr" placeholder="7,000,000" className="admin-input text-left" />
      </label>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className="admin-btn-primary">
        {pending ? "در حال ثبت..." : "ثبت نرخ دستی"}
      </button>
    </form>
  );
}

export function FetchNowButton() {
  const [state, action, pending] = useActionState(fetchRateNow, null);
  return (
    <form action={action} className="space-y-3">
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <RefreshCw className={`w-4 h-4 ${pending ? "animate-spin" : ""}`} />
        <span>{pending ? "در حال دریافت..." : "دریافت فوری از ارائه‌دهنده"}</span>
      </button>
      <FormMessage state={state} />
    </form>
  );
}

export interface RateSettingsValues {
  rateMode: string;
  rateProvider: string;
  providerUnit: string;
  fetchIntervalMin: number;
  maxRateAgeMin: number;
}

const field = "block text-xs font-medium text-slate-600 mb-1.5";

export function RateSettingsForm({ values, canEdit }: { values: RateSettingsValues; canEdit: boolean }) {
  const [state, action, pending] = useActionState(updateRateSettings, null);
  return (
    <form action={action} className="space-y-4">
      <fieldset disabled={!canEdit || pending} className="grid grid-cols-1 sm:grid-cols-2 gap-4 disabled:opacity-70">
        <label className="block">
          <span className={field}>حالت نرخ</span>
          <select name="rateMode" defaultValue={values.rateMode} className="admin-input">
            <option value="auto">خودکار (از ارائه‌دهنده)</option>
            <option value="manual">دستی</option>
          </select>
        </label>
        <label className="block">
          <span className={field}>ارائه‌دهنده</span>
          <select name="rateProvider" defaultValue={values.rateProvider} className="admin-input">
            <option value="oneapi">One API</option>
            <option value="talasanj">طلاسنج</option>
          </select>
        </label>
        <label className="block">
          <span className={field}>واحد پاسخ One API</span>
          <select name="providerUnit" defaultValue={values.providerUnit} className="admin-input">
            <option value="toman">تومان</option>
            <option value="rial">ریال</option>
            <option value="unknown">تأییدنشده (نرخ نمایش داده نمی‌شود)</option>
          </select>
        </label>
        <label className="block">
          <span className={field}>فاصله‌ی دریافت خودکار (دقیقه)</span>
          <input name="fetchIntervalMin" type="number" min={5} max={1440} defaultValue={values.fetchIntervalMin} dir="ltr" className="admin-input text-left" />
        </label>
        <label className="block">
          <span className={field}>مدت اعتبار نرخ برای قیمت‌گذاری (دقیقه)</span>
          <input name="maxRateAgeMin" type="number" min={10} max={10080} defaultValue={values.maxRateAgeMin} dir="ltr" className="admin-input text-left" />
        </label>
      </fieldset>
      <FormMessage state={state} />
      {canEdit ? (
        <button type="submit" disabled={pending} className="admin-btn-primary">
          {pending ? "در حال ذخیره..." : "ذخیره تنظیمات"}
        </button>
      ) : (
        <p className="text-xs text-slate-500">فقط مدیر می‌تواند این تنظیمات را تغییر دهد.</p>
      )}
    </form>
  );
}
