"use client";

import { startTransition, useActionState } from "react";
import { updateSiteSettings } from "@/app/admin/(panel)/settings/actions";
import type { SiteSettings } from "@/lib/site-settings";
import { FormMessage } from "./FormMessage";

const labelCls = "block text-xs font-medium text-slate-600 mb-1.5";

interface FieldProps {
  name: string;
  label: string;
  value: string;
  errors: Record<string, string>;
  hint?: string;
  dir?: "ltr" | "rtl";
  rows?: number;
  placeholder?: string;
}

function Field({ name, label, value, errors, hint, dir, rows, placeholder }: FieldProps) {
  const error = errors[name];
  const common = {
    name,
    defaultValue: value,
    dir,
    placeholder,
    "aria-invalid": error ? true : undefined,
    className: `admin-input ${error ? "border-red-400" : ""} ${dir === "ltr" ? "text-left" : ""}`,
  };
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {rows ? <textarea rows={rows} {...common} /> : <input {...common} />}
      {error ? (
        <span className="block text-xs text-red-600 mt-1">{error}</span>
      ) : (
        hint && <span className="block text-xs text-slate-400 mt-1">{hint}</span>
      )}
    </label>
  );
}

function Toggle({ name, label, checked, hint }: { name: string; label: string; checked: boolean; hint?: string }) {
  return (
    <label className="flex items-start gap-2.5 cursor-pointer">
      <input type="checkbox" name={name} defaultChecked={checked} className="mt-0.5 h-4 w-4 accent-brand-primary" />
      <span>
        <span className="block text-sm text-slate-800">{label}</span>
        {hint && <span className="block text-xs text-slate-400 mt-0.5">{hint}</span>}
      </span>
    </label>
  );
}

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="admin-card p-5 space-y-4">
      <div>
        <h2 className="font-heading-bold text-slate-900">{title}</h2>
        <p className="text-xs text-slate-500 mt-1">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function SiteSettingsForm({
  settings,
  headerRateEnabled,
  enamadFromEnv,
}: {
  settings: SiteSettings;
  headerRateEnabled: boolean;
  enamadFromEnv: boolean;
}) {
  const [state, action, pending] = useActionState(updateSiteSettings, null);
  const err = state?.fields ?? {};
  const f = { errors: err };
  const { contact, social, header, footer, enamad, seo } = settings;

  return (
    <form
      // Submitted manually so React does not reset the fields when validation fails.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-5"
    >
      <Section title="اطلاعات تماس" description="در فوتر، صفحه‌ی تماس با ما و لینک «پشتیبانی و مشاوره» بالای سایت نمایش داده می‌شود.">
        <Field name="contact.address" label="آدرس" value={contact.address} rows={2} {...f} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field name="contact.phone" label="تلفن ثابت" value={contact.phone} hint="همان‌طور که نوشته شود نمایش داده می‌شود؛ لینک تماس خودکار ساخته می‌شود." {...f} />
          <Field name="contact.mobile" label="موبایل (اختیاری)" value={contact.mobile} {...f} />
          <Field name="contact.email" label="ایمیل" value={contact.email} dir="ltr" {...f} />
          <Field name="contact.workingHours" label="ساعت کاری (اختیاری)" value={contact.workingHours} placeholder="شنبه تا پنجشنبه ۱۰ تا ۲۰" {...f} />
        </div>
        <Field
          name="contact.mapUrl"
          label="لینک نقشه (اختیاری)"
          value={contact.mapUrl}
          dir="ltr"
          placeholder="https://neshan.org/maps/..."
          hint="لینک گالری در نشان، بلد یا گوگل‌مپ؛ زیر آدرس، دکمه‌ی «مسیریابی» نمایش داده می‌شود."
          {...f}
        />
      </Section>

      <Section title="شبکه‌های اجتماعی" description="فقط مواردی که پر شوند در فوتر و صفحه‌ی تماس نمایش داده می‌شوند. آدرس کامل صفحه را وارد کنید.">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field name="social.instagram" label="اینستاگرام" value={social.instagram} dir="ltr" placeholder="https://instagram.com/..." {...f} />
          <Field name="social.telegram" label="تلگرام" value={social.telegram} dir="ltr" placeholder="https://t.me/..." {...f} />
          <Field name="social.whatsapp" label="واتس‌اپ" value={social.whatsapp} dir="ltr" placeholder="https://wa.me/98..." {...f} />
        </div>
      </Section>

      <Section title="هدر" description="نوار بالای سایت (فقط در دسکتاپ) و نمایش نرخ طلا در هدر.">
        <Toggle name="header.showTopbar" label="نمایش نوار بالای سایت" checked={header.showTopbar} />
        <Field name="header.topbarText" label="متن خوش‌آمدگویی نوار بالا" value={header.topbarText} {...f} />
        <Toggle
          name="headerRateEnabled"
          label="نمایش نرخ لحظه‌ای طلا در هدر"
          checked={headerRateEnabled}
          hint="با خاموش کردن، کادر نرخ از هدر دسکتاپ و موبایل حذف می‌شود؛ قیمت محصولات تغییری نمی‌کند."
        />
      </Section>

      <Section title="فوتر" description="متن معرفی، چهار ویژگی بالای فوتر و نوار پایین.">
        <Field name="footer.aboutText" label="متن معرفی گالری" value={footer.aboutText} rows={3} {...f} />
        <div>
          <span className={labelCls}>ویژگی‌های بالای فوتر</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {footer.trustItems.map((item, i) => (
              <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2.5">
                <span className="text-[11px] font-medium text-slate-400">ویژگی {["اول", "دوم", "سوم", "چهارم"][i]}</span>
                <Field name={`footer.trustItems.${i}.title`} label="عنوان" value={item.title} {...f} />
                <Field name={`footer.trustItems.${i}.subtitle`} label="توضیح کوتاه" value={item.subtitle} {...f} />
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field name="footer.copyrightText" label="متن کپی‌رایت" value={footer.copyrightText} {...f} />
          <Field name="footer.taglineText" label="متن کنار کپی‌رایت" value={footer.taglineText} {...f} />
        </div>
      </Section>

      <Section
        title="نماد اعتماد الکترونیکی (اینماد)"
        description="از کد نمادی که اینماد می‌دهد، مقدار id و Code را جدا کنید و این‌جا وارد کنید. تا خالی باشد، جای نماد به‌صورت قاب خالی نمایش داده می‌شود."
      >
        {enamadFromEnv && (
          <p className="text-xs rounded-lg px-3 py-2 border text-amber-700 bg-amber-50 border-amber-100">
            نماد فعلی از تنظیمات سرور (ENAMAD_ID) خوانده می‌شود. اگر این‌جا مقدار وارد کنید، مقدار پنل اولویت دارد.
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field name="enamad.id" label="شناسه (id)" value={enamadFromEnv ? "" : enamad.id} dir="ltr" placeholder="123456" {...f} />
          <Field name="enamad.code" label="کد (Code)" value={enamadFromEnv ? "" : enamad.code} dir="ltr" placeholder="AbCdEf123" {...f} />
        </div>
      </Section>

      <Section title="سئو و عنوان سایت" description="عنوانی که در تب مرورگر و نتایج گوگل دیده می‌شود. عنوان صفحه‌های داخلی به‌شکل «نام صفحه | نام سایت» ساخته می‌شود.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field name="seo.siteName" label="نام سایت" value={seo.siteName} {...f} />
          <Field name="seo.title" label="عنوان صفحه‌ی اصلی" value={seo.title} {...f} />
        </div>
        <Field name="seo.description" label="توضیحات (meta description)" value={seo.description} rows={3} hint="حدود ۱۵۰ تا ۱۶۰ کاراکتر بهترین نتیجه را در گوگل دارد." {...f} />
      </Section>

      <div className="sticky bottom-0 -mx-1 px-1 py-3 bg-slate-50/95 backdrop-blur flex flex-wrap items-center gap-3 border-t border-slate-200">
        <button type="submit" disabled={pending} className="admin-btn-primary">
          {pending ? "در حال ذخیره..." : "ذخیره تنظیمات"}
        </button>
        <div className="flex-1 min-w-48">
          <FormMessage state={state} />
        </div>
      </div>
    </form>
  );
}
