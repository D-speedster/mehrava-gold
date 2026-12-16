import type { Metadata } from "next";
import Link from "next/link";
import { SiteSettingsForm } from "@/components/admin/SiteSettingsForm";
import { requirePanelUser } from "@/server/auth/session";
import { getStoreSettings } from "@/server/settings";
import { getSiteSettingsForAdmin } from "@/server/site-settings";

export const metadata: Metadata = { title: "تنظیمات سایت" };

export default async function SettingsPage() {
  const user = await requirePanelUser();

  if (user.role !== "ADMIN") {
    return (
      <div className="admin-card p-6 max-w-xl text-sm text-slate-600">
        تنظیمات سایت فقط برای مدیر در دسترس است.{" "}
        <Link href="/admin" className="text-brand-primary underline">
          بازگشت به داشبورد
        </Link>
      </div>
    );
  }

  const [{ settings, enamadFromEnv }, store] = await Promise.all([getSiteSettingsForAdmin(), getStoreSettings()]);

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl font-heading-bold text-slate-900">تنظیمات سایت</h1>
        <p className="text-xs text-slate-500 mt-1">
          اطلاعات تماس، هدر، فوتر، شبکه‌های اجتماعی، نماد اعتماد و سئو. تغییرات با ذخیره فوراً روی سایت اعمال می‌شوند.
        </p>
      </div>
      <SiteSettingsForm settings={settings} headerRateEnabled={store.headerRateEnabled} enamadFromEnv={enamadFromEnv} />
    </div>
  );
}
