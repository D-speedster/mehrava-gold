import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { InlineWeight } from "@/components/admin/InlineWeight";
import { STATUS_LABEL, STATUS_TONE } from "@/components/admin/product-labels";
import { toPersianDigits } from "@/lib/persian";
import { prisma } from "@/server/db";
import { requirePanelUser } from "@/server/auth/session";
import { listAdminProducts, parseListQuery, type ProductListQuery } from "@/server/admin/products";

export const metadata: Metadata = { title: "محصولات" };


function pageHref(query: ProductListQuery, page: number) {
  const p = new URLSearchParams();
  if (query.q) p.set("q", query.q);
  if (query.status) p.set("status", query.status);
  if (query.categoryId) p.set("category", String(query.categoryId));
  if (query.weight) p.set("weight", query.weight);
  if (page > 1) p.set("page", String(page));
  const s = p.toString();
  return `/admin/products${s ? `?${s}` : ""}`;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePanelUser();
  const query = parseListQuery(await searchParams);
  const [{ rows, total, pages }, categories] = await Promise.all([
    listAdminProducts(query),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
  ]);
  const filtered = Boolean(query.q || query.status || query.categoryId || query.weight);

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-heading-bold text-slate-900">محصولات</h1>
          <p className="text-xs text-slate-500 mt-1">
            {toPersianDigits(total)} محصول{filtered ? " با این فیلترها" : ""} · وزن دقیق را همین‌جا وارد کنید؛ با Enter یا
            خروج از کادر ذخیره می‌شود.
          </p>
        </div>
        <Link href="/admin/products/new" className="admin-btn-primary">
          <Plus className="w-4 h-4" />
          <span>افزودن محصول</span>
        </Link>
      </div>

      <form className="admin-card p-3 flex flex-wrap items-center gap-2">
        <input
          name="q"
          defaultValue={query.q}
          placeholder="جستجو در عنوان یا کد محصول"
          className="admin-input !w-auto flex-1 min-w-48"
        />
        <select name="status" defaultValue={query.status ?? ""} className="admin-input !w-auto">
          <option value="">همه‌ی وضعیت‌ها</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select name="category" defaultValue={query.categoryId ?? ""} className="admin-input !w-auto">
          <option value="">همه‌ی دسته‌ها</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select name="weight" defaultValue={query.weight ?? ""} className="admin-input !w-auto">
          <option value="">همه‌ی وزن‌ها</option>
          <option value="exact">وزن دقیق دارد</option>
          <option value="approx">فقط وزن حدودی</option>
          <option value="none">بدون وزن</option>
        </select>
        <button type="submit" className="admin-btn-primary">
          اعمال
        </button>
        {filtered && (
          <Link href="/admin/products" className="text-xs text-slate-500 hover:text-slate-800 px-2">
            حذف فیلترها
          </Link>
        )}
      </form>

      <div className="admin-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-slate-500 bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-right font-medium px-4 py-2.5">محصول</th>
              <th className="text-right font-medium px-3 py-2.5">دسته</th>
              <th className="text-right font-medium px-3 py-2.5">وزن حدودی</th>
              <th className="text-right font-medium px-3 py-2.5">وزن دقیق (گرم)</th>
              <th className="text-right font-medium px-4 py-2.5">وضعیت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500 text-xs">
                  محصولی پیدا نشد.
                </td>
              </tr>
            )}
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-2">
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 group">
                    {p.image ? (
                      <img src={p.image} alt="" className="w-10 h-10 rounded-md object-cover bg-slate-100 shrink-0" />
                    ) : (
                      <span className="w-10 h-10 rounded-md bg-slate-100 shrink-0" />
                    )}
                    <span className="min-w-0">
                      <span className="block text-slate-900 group-hover:text-brand-primary truncate max-w-xs">{p.title}</span>
                      <span className="block text-xs text-slate-400" dir="ltr">
                        {p.sku}
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="px-3 py-2 text-xs text-slate-600 whitespace-nowrap">{p.category ?? "—"}</td>
                <td className="px-3 py-2 text-xs text-slate-500 whitespace-nowrap">{p.weightText || "—"}</td>
                <td className="px-3 py-2">
                  <InlineWeight productId={p.id} value={p.weightGrams} />
                </td>
                <td className="px-4 py-2">
                  <span className={`text-xs rounded-full px-2.5 py-1 whitespace-nowrap ${STATUS_TONE[p.status]}`}>
                    {STATUS_LABEL[p.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-3 text-xs">
          {query.page > 1 ? (
            <Link href={pageHref(query, query.page - 1)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 hover:bg-slate-50">
              قبلی
            </Link>
          ) : (
            <span className="px-3 py-1.5 text-slate-300">قبلی</span>
          )}
          <span className="text-slate-500">
            صفحه {toPersianDigits(query.page)} از {toPersianDigits(pages)}
          </span>
          {query.page < pages ? (
            <Link href={pageHref(query, query.page + 1)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 hover:bg-slate-50">
              بعدی
            </Link>
          ) : (
            <span className="px-3 py-1.5 text-slate-300">بعدی</span>
          )}
        </nav>
      )}
    </div>
  );
}
