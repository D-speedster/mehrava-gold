import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { CategoryForm, CategoryImage, DeleteCategory } from "@/components/admin/CategoryForms";
import { requirePanelUser } from "@/server/auth/session";
import { getAdminCategory } from "@/server/admin/categories";

export const metadata: Metadata = { title: "ویرایش دسته" };

export default async function CategoryEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await requirePanelUser();
  const { id: idParam } = await params;
  const { created } = await searchParams;
  const isNew = idParam === "new";
  const id = Number(idParam);
  if (!isNew && !(Number.isInteger(id) && id > 0)) notFound();

  const category = isNew ? null : await getAdminCategory(id);
  if (!isNew && !category) notFound();

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/admin/categories" className="text-xs text-slate-500 hover:text-slate-800">
            → دسته‌بندی‌ها
          </Link>
          <h1 className="text-xl font-heading-bold text-slate-900 mt-1">{category ? category.name : "افزودن دسته"}</h1>
        </div>
        {category && (
          <Link
            href={`/product-category/${encodeURIComponent(category.slug)}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>مشاهده در سایت</span>
          </Link>
        )}
      </div>

      {created && (
        <p role="status" className="text-xs rounded-lg px-3 py-2 border text-emerald-700 bg-emerald-50 border-emerald-100">
          دسته ایجاد شد. حالا می‌توانید تصویر اضافه کنید.
        </p>
      )}

      <CategoryForm
        values={
          category
            ? { id: category.id, name: category.name, slug: category.slug, description: category.description ?? "" }
            : { id: null, name: "", slug: "", description: "" }
        }
      />
      {category && <CategoryImage categoryId={category.id} image={category.image} />}
      {category && <DeleteCategory categoryId={category.id} productCount={category._count.products} />}
    </div>
  );
}
