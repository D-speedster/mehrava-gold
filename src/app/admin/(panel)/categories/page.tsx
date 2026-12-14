import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import { requirePanelUser } from "@/server/auth/session";
import { listAdminCategories } from "@/server/admin/categories";
import { moveCategory } from "./actions";

export const metadata: Metadata = { title: "دسته‌بندی‌ها" };

const moveBtn =
  "w-7 h-7 inline-flex items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed";

export default async function CategoriesPage() {
  await requirePanelUser();
  const categories = await listAdminCategories();

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-heading-bold text-slate-900">دسته‌بندی‌ها</h1>
          <p className="text-xs text-slate-500 mt-1">ترتیب این فهرست، ترتیب دسته‌ها در منو و صفحه‌ی اصلی سایت است.</p>
        </div>
        <Link href="/admin/categories/new" className="admin-btn-primary">
          <Plus className="w-4 h-4" />
          <span>افزودن دسته</span>
        </Link>
      </div>

      <div className="admin-card divide-y divide-slate-100">
        {categories.length === 0 && <p className="px-5 py-8 text-center text-xs text-slate-500">هنوز دسته‌ای ندارید.</p>}
        {categories.map((c, i) => (
          <div key={c.id} className="flex items-center gap-4 px-4 py-3">
            {/* One form per direction: the clicked button's name/value is not reliably sent with a server action. */}
            <div className="flex flex-col gap-1">
              <form action={moveCategory}>
                <input type="hidden" name="id" value={c.id} />
                <input type="hidden" name="dir" value="up" />
                <button disabled={i === 0} className={moveBtn} aria-label="بالاتر">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
              </form>
              <form action={moveCategory}>
                <input type="hidden" name="id" value={c.id} />
                <input type="hidden" name="dir" value="down" />
                <button disabled={i === categories.length - 1} className={moveBtn} aria-label="پایین‌تر">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
            {c.image ? (
              <img src={c.image} alt="" className="w-12 h-12 rounded-lg object-cover bg-slate-100 shrink-0" />
            ) : (
              <span className="w-12 h-12 rounded-lg bg-slate-100 shrink-0" />
            )}
            <Link href={`/admin/categories/${c.id}`} className="flex-1 min-w-0 group">
              <span className="block text-sm text-slate-900 group-hover:text-brand-primary">{c.name}</span>
              <span className="block text-xs text-slate-400 truncate">نامک: {c.slug}</span>
            </Link>
            <Link
              href={`/admin/products?category=${c.id}`}
              className="text-xs text-slate-500 hover:text-brand-primary whitespace-nowrap"
            >
              {toPersianDigits(c._count.products)} محصول
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
