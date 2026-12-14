"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Heart,
  Maximize2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import {
  calculateEstimatedGoldPrice,
  formatTomanFa,
  toPersianDigits,
} from "@/lib/persian";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/types/product";

interface SingleProductViewProps {
  product: Product;
  related: Product[];
}

export function SingleProductView({ product, related }: SingleProductViewProps) {
  const { addToCart, toggleWishlist, isInWishlist, goldRate } = useStore();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<"desc" | "specs" | "rules">("desc");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const wished = isInWishlist(product.id);
  const liveRate = goldRate?.available && goldRate.rate ? goldRate.rate : null;

  const estMin =
    liveRate && product.weightMin
      ? calculateEstimatedGoldPrice(product.weightMin, liveRate)
      : null;
  const estMax =
    liveRate && product.weightMax && product.weightMax !== product.weightMin
      ? calculateEstimatedGoldPrice(product.weightMax, liveRate)
      : null;

  const handleAdd = () => {
    addToCart(product, qty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  return (
    <div className="pb-16 bg-brand-primary text-brand-text">
      {/* Breadcrumbs */}
      <div className="bg-brand-primary-dark border-b border-alukas-border py-4 mb-8">
        <div className="pls-container text-xs text-alukas-muted flex items-center gap-2 flex-wrap">
          <Link href="/" className="hover:text-brand-secondary">
            خانه
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-brand-secondary">
            فروشگاه
          </Link>
          <span>/</span>
          <Link
            href={`/product-category/${encodeURIComponent(product.categorySlug)}`}
            className="hover:text-brand-secondary"
          >
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-brand-secondary font-medium">{product.title}</span>
        </div>
      </div>

      {/* Main 2-column Single Product Layout */}
      <div className="pls-container grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
        {/* Gallery (White frame preserving original product image) */}
        <div className="md:col-span-6">
          <div className="relative bg-white border border-brand-secondary/30 aspect-square overflow-hidden group">
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-cover"
            />
            {product.isNew && (
              <span className="absolute top-4 right-4 px-3 py-1 text-xs font-medium bg-alukas-new text-white">
                جدید
              </span>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="بزرگنمایی تصویر"
              className="absolute bottom-4 left-4 w-10 h-10 rounded-full bg-brand-primary/90 shadow-md flex items-center justify-center text-white hover:bg-brand-secondary hover:text-brand-primary transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="md:col-span-6 flex flex-col">
          <Link
            href={`/product-category/${encodeURIComponent(product.categorySlug)}`}
            className="text-xs font-medium text-brand-secondary hover:underline mb-2 inline-block"
          >
            {product.category}
          </Link>

          <h1 className="text-2xl sm:text-3xl font-heading-bold text-white mb-3">
            {product.title}
          </h1>

          <div className="flex items-center gap-4 text-xs text-alukas-muted pb-4 mb-5 border-b border-alukas-border">
            <span>
              کد داخلی: <strong className="font-mono text-white">{product.sku}</strong>
            </span>
            <span>·</span>
            <span>عیار: ۱۸ (۷۵۰)</span>
          </div>

          {/* Live Gold Price & Breakdown Box */}
          <div className="bg-brand-primary-dark border border-brand-secondary/35 p-4 mb-6 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-brand-secondary font-bold">نرخ لحظه‌ای طلای ۱۸ عیار:</span>
              <span className="font-bold text-white">
                {liveRate ? formatTomanFa(liveRate) : "در حال دریافت..."}
              </span>
            </div>

            {product.weightText && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-alukas-muted">وزن حدودی قطعه:</span>
                <span className="font-bold text-brand-secondary">{product.weightText}</span>
              </div>
            )}

            {estMin ? (
              <div className="pt-3 border-t border-alukas-border">
                <div className="text-xs text-alukas-muted mb-1">
                  برآورد قیمت بر اساس نرخ لحظه‌ای (شامل اجرت و سود استاندارد):
                </div>
                <div className="text-xl font-bold text-brand-secondary">
                  {estMax
                    ? `${formatTomanFa(estMin.total)} الی ${formatTomanFa(estMax.total)}`
                    : formatTomanFa(estMin.total)}
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3 text-[11px] text-brand-text bg-brand-primary p-2.5 border border-alukas-border">
                  <div>
                    <span className="block text-alukas-muted">ارزش طلا:</span>
                    <span className="font-medium text-white">{formatTomanFa(estMin.goldValue)}</span>
                  </div>
                  <div>
                    <span className="block text-alukas-muted">اجرت ساخت (۱۲٪):</span>
                    <span className="font-medium text-white">{formatTomanFa(estMin.wage)}</span>
                  </div>
                  <div>
                    <span className="block text-alukas-muted">سود گالری (۷٪):</span>
                    <span className="font-medium text-white">{formatTomanFa(estMin.profit)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="pt-2 border-t border-alukas-border text-xs text-brand-text">
                وزن و قیمت نهایی این محصول بر اساس نرخ لحظه‌ای طلا در زمان ثبت سفارش
                اعلام می‌شود.
              </div>
            )}
          </div>

          <p className="text-xs text-alukas-muted leading-7 mb-6">
            اطلاعات و وزن‌ها مطابق مشخصات تأمین‌کننده و حدودی هستند؛ وزن دقیق، موجودی
            و قیمت پیش از خرید نهایی توسط کارشناسان گالری مهرآوا تأیید می‌شوند.
          </p>

          {/* Add to Cart + Quantity + Wishlist */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="inline-flex items-center border border-alukas-border bg-brand-primary-dark h-11">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3 h-full hover:bg-surface-elevated text-white"
                aria-label="کاهش تعداد"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-4 text-sm font-medium text-white">{toPersianDigits(qty)}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="px-3 h-full hover:bg-surface-elevated text-white"
                aria-label="افزایش تعداد"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 min-w-[180px] h-11 bg-brand-secondary text-brand-primary text-xs sm:text-sm font-bold hover:bg-brand-secondary-light transition-colors flex items-center justify-center gap-2"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>به سبد خرید اضافه شد</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>افزودن به سبد خرید</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="افزودن به علاقه‌مندی‌ها"
              className={`h-11 px-4 border border-alukas-border flex items-center justify-center transition-colors ${
                wished
                  ? "text-red-400 border-red-400/40 bg-red-950/30"
                  : "text-white hover:border-brand-secondary"
              }`}
            >
              <Heart className={`w-4 h-4 ${wished ? "fill-current" : ""}`} />
            </button>
          </div>

          {/* Trust Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-5 border-t border-alukas-border text-xs text-brand-text">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-secondary shrink-0" />
              <span>تضمین اصالت طلای ۱۸ عیار + فاکتور رسمی</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-brand-secondary shrink-0" />
              <span>ارسال بیمه‌شده و بسته‌بندی اختصاصی</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Tabs */}
      <div className="pls-container mt-14">
        <div className="flex border-b border-alukas-border gap-6 text-sm font-medium">
          {[
            { id: "desc", label: "توضیحات محصول" },
            { id: "specs", label: "مشخصات فنی" },
            { id: "rules", label: "شرایط خرید و ارسال" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`pb-3 border-b-2 transition-colors ${
                activeTab === t.id
                  ? "border-brand-secondary text-brand-secondary font-bold"
                  : "border-transparent text-alukas-muted hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="py-6 text-xs sm:text-sm text-brand-text leading-8 max-w-3xl">
          {activeTab === "desc" && (
            <div className="space-y-3">
              <p className="whitespace-pre-line">{product.caption}</p>
              <p className="text-alukas-muted">
                تمامی محصولات گالری مهرآوا با عیار استاندارد ۷۵۰ (طلای ۱۸ عیار) عرضه
                می‌شوند و همراه با فاکتور رسمی و بسته‌بندی اختصاصی ارسال می‌گردند.
              </p>
            </div>
          )}
          {activeTab === "specs" && (
            <table className="w-full max-w-lg border border-alukas-border text-xs">
              <tbody className="divide-y divide-alukas-border">
                <tr>
                  <td className="p-3 bg-brand-primary-dark font-medium text-brand-secondary w-40">
                    کد محصول
                  </td>
                  <td className="p-3 font-mono text-white">{product.sku}</td>
                </tr>
                <tr>
                  <td className="p-3 bg-brand-primary-dark font-medium text-brand-secondary">
                    دسته‌بندی
                  </td>
                  <td className="p-3 text-white">{product.category}</td>
                </tr>
                <tr>
                  <td className="p-3 bg-brand-primary-dark font-medium text-brand-secondary">
                    عیار طلا
                  </td>
                  <td className="p-3 text-white">۱۸ عیار (۷۵۰)</td>
                </tr>
                <tr>
                  <td className="p-3 bg-brand-primary-dark font-medium text-brand-secondary">
                    وزن حدودی
                  </td>
                  <td className="p-3 text-white">{product.weightText || "نیازمند استعلام"}</td>
                </tr>
              </tbody>
            </table>
          )}
          {activeTab === "rules" && (
            <ul className="list-disc pr-5 space-y-2 text-brand-text">
              <li>محاسبه قیمت نهایی بر اساس نرخ لحظه‌ای طلای ۱۸ عیار انجام می‌شود.</li>
              <li>ارسال سفارش‌ها با پوشش کامل بیمه و بسته‌بندی ضدضربه صورت می‌گیرد.</li>
              <li>پیش از ارسال، وزن دقیق قطعه با ترازوی استاندارد تأیید و اطلاع‌رسانی می‌شود.</li>
            </ul>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="pls-container mt-12 pt-10 border-t border-alukas-border">
          <h2 className="text-xl font-heading-bold text-brand-secondary mb-6">
            محصولات مرتبط در دسته {product.category}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-5 left-5 w-10 h-10 rounded-full bg-brand-secondary text-brand-primary flex items-center justify-center"
            aria-label="بستن تصویر"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={product.image}
            alt={product.title}
            className="max-w-full max-h-[88vh] object-contain bg-white"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
