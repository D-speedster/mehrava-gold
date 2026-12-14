"use client";

import { startTransition, useActionState, useState } from "react";
import { saveProduct } from "@/app/admin/(panel)/products/actions";
import { FormMessage } from "./FormMessage";
import { STATUS_LABEL } from "./product-labels";

export interface ProductFormValues {
  id: number | null;
  title: string;
  sku: string;
  slug: string;
  status: keyof typeof STATUS_LABEL;
  categoryId: number | null;
  pricingMode: "JEWELRY" | "STANDARD";
  fixedPrice: string;
  weightGrams: string;
  approxWeightMin: string;
  approxWeightMax: string;
  weightText: string;
  shortDescription: string;
  description: string;
  isFeatured: boolean;
  isNew: boolean;
  inStock: boolean;
}

const label = "block text-xs font-medium text-slate-600 mb-1.5";

function Field({
  name,
  title,
  error,
  hint,
  children,
}: {
  name: string;
  title: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block" htmlFor={name}>
      <span className={label}>{title}</span>
      {children}
      {error ? (
        <span className="block text-xs text-red-600 mt-1">{error}</span>
      ) : hint ? (
        <span className="block text-xs text-slate-400 mt-1">{hint}</span>
      ) : null}
    </label>
  );
}

export function ProductForm({
  values,
  categories,
}: {
  values: ProductFormValues;
  categories: { id: number; name: string }[];
}) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [mode, setMode] = useState(values.pricingMode);
  const err = state?.fields ?? {};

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
      {values.id && <input type="hidden" name="id" value={values.id} />}

      <section className="admin-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Field name="title" title="عنوان محصول" error={err.title}>
            <input id="title" name="title" required defaultValue={values.title} className="admin-input" />
          </Field>
        </div>
        <Field name="sku" title="کد محصول (SKU)" error={err.sku} hint="حروف انگلیسی، عدد و خط تیره؛ مثلاً HERMUS-TG-0014">
          <input id="sku" name="sku" required dir="ltr" defaultValue={values.sku} className="admin-input text-left" />
        </Field>
        <Field name="slug" title="نامک (آدرس صفحه)" error={err.slug} hint="خالی بماند تا از کد محصول ساخته شود.">
          <input id="slug" name="slug" dir="ltr" defaultValue={values.slug} className="admin-input text-left" />
        </Field>
        <Field name="categoryId" title="دسته‌بندی" error={err.categoryId}>
          <select id="categoryId" name="categoryId" defaultValue={values.categoryId ?? ""} className="admin-input">
            <option value="">بدون دسته</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field name="status" title="وضعیت" error={err.status} hint="فقط محصولات منتشرشده در سایت دیده می‌شوند.">
          <select id="status" name="status" defaultValue={values.status} className="admin-input">
            {Object.entries(STATUS_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
          {(
            [
              ["inStock", "موجود"],
              ["isFeatured", "محصول ویژه"],
              ["isNew", "جدید"],
            ] as const
          ).map(([name, text]) => (
            <label key={name} className="inline-flex items-center gap-2">
              <input type="checkbox" name={name} defaultChecked={values[name]} className="w-4 h-4 accent-brand-primary" />
              <span>{text}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="admin-card p-5 space-y-4">
        <h2 className="font-heading-bold text-slate-900">وزن و قیمت</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field name="pricingMode" title="روش قیمت‌گذاری">
            <select
              id="pricingMode"
              name="pricingMode"
              value={mode}
              onChange={(e) => setMode(e.target.value as typeof mode)}
              className="admin-input"
            >
              <option value="JEWELRY">طلا (وزن × نرخ روز + اجرت و سود)</option>
              <option value="STANDARD">قیمت ثابت</option>
            </select>
          </Field>
          {/* Both stay in the form so switching mode never clears the other value. */}
          <div className={mode === "STANDARD" ? "" : "hidden"}>
            <Field name="fixedPrice" title="قیمت ثابت (تومان)" error={err.fixedPrice}>
              <input id="fixedPrice" name="fixedPrice" inputMode="numeric" dir="ltr" defaultValue={values.fixedPrice} className="admin-input text-left" />
            </Field>
          </div>
          <div className={mode === "STANDARD" ? "hidden" : ""}>
            <Field
              name="weightGrams"
              title="وزن دقیق (گرم)"
              error={err.weightGrams}
              hint="با وزن دقیق، قیمت قطعی نمایش داده می‌شود؛ بدون آن، بازه‌ی قیمت از وزن حدودی."
            >
              <input id="weightGrams" name="weightGrams" inputMode="decimal" dir="ltr" defaultValue={values.weightGrams} className="admin-input text-left" />
            </Field>
          </div>
          <Field name="approxWeightMin" title="وزن حدودی — حداقل (گرم)" error={err.approxWeightMin}>
            <input id="approxWeightMin" name="approxWeightMin" inputMode="decimal" dir="ltr" defaultValue={values.approxWeightMin} className="admin-input text-left" />
          </Field>
          <Field name="approxWeightMax" title="وزن حدودی — حداکثر (گرم)" error={err.approxWeightMax}>
            <input id="approxWeightMax" name="approxWeightMax" inputMode="decimal" dir="ltr" defaultValue={values.approxWeightMax} className="admin-input text-left" />
          </Field>
          <div className="sm:col-span-2">
            <Field name="weightText" title="متن وزن برای نمایش" error={err.weightText} hint="مثلاً «۱.۸ الی ۲.۵ گرم»">
              <input id="weightText" name="weightText" defaultValue={values.weightText} className="admin-input" />
            </Field>
          </div>
        </div>
        <p className="text-xs text-slate-400">اجرت و سود از تنظیمات فروشگاه خوانده می‌شود.</p>
      </section>

      <section className="admin-card p-5 space-y-4">
        <h2 className="font-heading-bold text-slate-900">توضیحات</h2>
        <Field name="shortDescription" title="توضیح کوتاه" error={err.shortDescription}>
          <textarea id="shortDescription" name="shortDescription" rows={2} defaultValue={values.shortDescription} className="admin-input" />
        </Field>
        <Field name="description" title="توضیحات کامل" error={err.description}>
          <textarea id="description" name="description" rows={6} defaultValue={values.description} className="admin-input" />
        </Field>
      </section>

      <div className="sticky bottom-0 -mx-1 px-1 py-3 bg-slate-50/95 backdrop-blur flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="admin-btn-primary">
          {pending ? "در حال ذخیره..." : values.id ? "ذخیره تغییرات" : "ایجاد محصول"}
        </button>
        <div className="flex-1 min-w-48">
          <FormMessage state={state} />
        </div>
      </div>
    </form>
  );
}
