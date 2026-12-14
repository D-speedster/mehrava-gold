"use client";

import { startTransition, useActionState, useRef } from "react";
import { Trash2, Upload } from "lucide-react";
import {
  deleteCategory,
  removeCategoryImage,
  saveCategory,
  uploadCategoryImage,
} from "@/app/admin/(panel)/categories/actions";
import { FormMessage } from "./FormMessage";

export interface CategoryFormValues {
  id: number | null;
  name: string;
  slug: string;
  description: string;
}

const label = "block text-xs font-medium text-slate-600 mb-1.5";

export function CategoryForm({ values }: { values: CategoryFormValues }) {
  const [state, action, pending] = useActionState(saveCategory, null);
  const err = state?.fields ?? {};
  return (
    <form
      // Submitted manually so React does not reset the fields when validation fails.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="admin-card p-5 space-y-4"
    >
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className={label}>نام دسته</span>
          <input name="name" required defaultValue={values.name} className="admin-input" />
          {err.name && <span className="block text-xs text-red-600 mt-1">{err.name}</span>}
        </label>
        <label className="block">
          <span className={label}>نامک (آدرس صفحه)</span>
          <input name="slug" defaultValue={values.slug} className="admin-input" />
          {err.slug ? (
            <span className="block text-xs text-red-600 mt-1">{err.slug}</span>
          ) : (
            <span className="block text-xs text-slate-400 mt-1">
              خالی بماند تا از نام ساخته شود. تغییر نامک، آدرس صفحه‌ی دسته را عوض می‌کند.
            </span>
          )}
        </label>
      </div>
      <label className="block">
        <span className={label}>توضیح</span>
        <textarea name="description" rows={3} defaultValue={values.description} className="admin-input" />
        {err.description && <span className="block text-xs text-red-600 mt-1">{err.description}</span>}
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="admin-btn-primary">
          {pending ? "در حال ذخیره..." : values.id ? "ذخیره تغییرات" : "ایجاد دسته"}
        </button>
        <div className="flex-1 min-w-48">
          <FormMessage state={state} />
        </div>
      </div>
    </form>
  );
}

export function CategoryImage({ categoryId, image }: { categoryId: number; image: string | null }) {
  const [state, upload, pending] = useActionState(uploadCategoryImage.bind(null, categoryId), null);
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <section className="admin-card p-5 space-y-3">
      <h2 className="font-heading-bold text-slate-900">تصویر دسته</h2>
      <p className="text-xs text-slate-500">در صفحه‌ی اصلی و منوی سایت نمایش داده می‌شود. JPG، PNG یا WebP، حداکثر ۵ مگابایت.</p>
      <div className="flex flex-wrap items-center gap-4">
        {image ? (
          <img src={image} alt="" className="w-24 h-24 rounded-lg object-cover border border-slate-200 bg-slate-50" />
        ) : (
          <span className="w-24 h-24 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
            بدون تصویر
          </span>
        )}
        <div className="flex flex-wrap gap-2">
          <form action={upload}>
            <input
              ref={fileRef}
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => e.currentTarget.files?.length && e.currentTarget.form?.requestSubmit()}
            />
            <button
              type="button"
              disabled={pending}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              <span>{pending ? "در حال آپلود..." : image ? "تعویض تصویر" : "افزودن تصویر"}</span>
            </button>
          </form>
          {image && (
            <form
              action={removeCategoryImage}
              onSubmit={(e) => {
                if (!confirm("تصویر دسته حذف شود؟")) e.preventDefault();
              }}
            >
              <input type="hidden" name="id" value={categoryId} />
              <button className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:text-red-600 hover:bg-red-50">حذف تصویر</button>
            </form>
          )}
        </div>
      </div>
      <FormMessage state={state} />
    </section>
  );
}

export function DeleteCategory({ categoryId, productCount }: { categoryId: number; productCount: number }) {
  const [state, action, pending] = useActionState(deleteCategory, null);
  return (
    <section className="admin-card p-5 space-y-3">
      <h2 className="font-heading-bold text-slate-900">حذف دسته</h2>
      {productCount > 0 ? (
        <p className="text-xs text-slate-500">
          این دسته محصول دارد و حذف نمی‌شود. اول محصولاتش را از صفحه‌ی محصولات به دسته‌ی دیگری منتقل کنید.
        </p>
      ) : (
        <form
          action={action}
          onSubmit={(e) => {
            if (!confirm("این دسته برای همیشه حذف شود؟")) e.preventDefault();
          }}
          className="space-y-3"
        >
          <input type="hidden" name="id" value={categoryId} />
          <button
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            <span>{pending ? "در حال حذف..." : "حذف دسته"}</span>
          </button>
          <FormMessage state={state} />
        </form>
      )}
    </section>
  );
}
