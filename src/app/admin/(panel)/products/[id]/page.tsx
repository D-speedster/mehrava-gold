import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { ImageManager } from "@/components/admin/ImageManager";
import { ProductForm, type ProductFormValues } from "@/components/admin/ProductForm";
import { prisma } from "@/server/db";
import { requirePanelUser } from "@/server/auth/session";
import { getAdminProduct } from "@/server/admin/products";

export const metadata: Metadata = { title: "ویرایش محصول" };

const EMPTY: ProductFormValues = {
  id: null,
  title: "",
  sku: "",
  slug: "",
  status: "DRAFT",
  categoryId: null,
  pricingMode: "JEWELRY",
  fixedPrice: "",
  weightGrams: "",
  approxWeightMin: "",
  approxWeightMax: "",
  weightText: "",
  shortDescription: "",
  description: "",
  isFeatured: false,
  isNew: false,
  inStock: true,
};

export default async function ProductEditPage({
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

  const [product, categories] = await Promise.all([
    isNew ? null : getAdminProduct(id),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
  ]);
  if (!isNew && !product) notFound();

  const str = (v: { toString(): string } | null) => (v === null ? "" : v.toString());
  const values: ProductFormValues = product
    ? {
        id: product.id,
        title: product.title,
        sku: product.sku,
        slug: product.slug,
        status: product.status,
        categoryId: product.categoryId,
        pricingMode: product.pricingMode === "STANDARD" ? "STANDARD" : "JEWELRY",
        fixedPrice: str(product.fixedPrice),
        weightGrams: str(product.weightGrams),
        approxWeightMin: str(product.approxWeightMin),
        approxWeightMax: str(product.approxWeightMax),
        weightText: product.weightText ?? "",
        shortDescription: product.shortDescription ?? "",
        description: product.description ?? "",
        isFeatured: product.isFeatured,
        isNew: product.isNew,
        inStock: product.inStock,
      }
    : EMPTY;

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/admin/products" className="text-xs text-slate-500 hover:text-slate-800">
            → محصولات
          </Link>
          <h1 className="text-xl font-heading-bold text-slate-900 mt-1">{product ? product.title : "افزودن محصول"}</h1>
        </div>
        {product?.status === "PUBLISHED" && (
          <Link
            href={`/product/${encodeURIComponent(product.slug)}`}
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
          محصول ایجاد شد. حالا می‌توانید تصویر اضافه کنید.
        </p>
      )}
      {product?.pricingMode === "COIN" && (
        <p className="text-xs rounded-lg px-3 py-2 border text-amber-700 bg-amber-50 border-amber-100">
          این محصول سکه است و قیمت‌گذاری سکه هنوز فعال نیست؛ با ذخیره، روش قیمت‌گذاری به «طلا» تغییر می‌کند.
        </p>
      )}

      {product && <ImageManager productId={product.id} images={product.images.map((i) => ({ id: i.id, url: i.url }))} />}
      <ProductForm values={values} categories={categories} />
    </div>
  );
}
