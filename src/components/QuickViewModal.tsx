"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, X } from "lucide-react";
import { formatPrice } from "@/lib/price";
import { useStore } from "@/context/StoreContext";
import { useOverlay } from "@/hooks/useOverlay";
import type { Product } from "@/types/product";

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  // Keep showing the last product while the window animates closed.
  const lastRef = useRef<Product | null>(null);
  if (quickViewProduct) lastRef.current = quickViewProduct;
  const product = quickViewProduct ?? lastRef.current;
  const { mounted, state } = useOverlay(!!quickViewProduct, () => setQuickViewProduct(null));
  if (!mounted || !product) return null;

  const wished = isInWishlist(product.id);
  const { price } = product;
  const priceLabel = formatPrice(price);

  return (
    <div data-state={state} className="ov-root fixed inset-0 z-[85] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={product.title}>
      <div className="ov-backdrop" onClick={() => setQuickViewProduct(null)} />
      <div className="ov-pop bg-brand-primary text-white w-full max-w-3xl max-h-[90svh] overflow-y-auto rounded-2xl shadow-2xl border border-brand-secondary/25 relative grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="بستن نمایش سریع"
          className="absolute top-3 left-3 z-10 w-8 h-8 rounded-full bg-brand-primary-dark/90 shadow flex items-center justify-center text-white hover:bg-brand-secondary hover:text-brand-primary transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-black aspect-square">
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs text-brand-secondary font-medium mb-1">
              {product.category}
            </div>
            <h2 className="text-lg font-heading-bold text-white mb-2">
              {product.title}
            </h2>
            <div className="text-xs text-alukas-muted mb-4">
              کد محصول: <span className="font-mono text-brand-text">{product.sku}</span>
            </div>

            {product.weightText && (
              <div className="p-3 bg-brand-primary-dark border border-alukas-border text-xs mb-4">
                <span className="text-alukas-muted">وزن حدودی: </span>
                <span className="font-bold text-brand-secondary">
                  {product.weightText}
                </span>
              </div>
            )}

            {priceLabel ? (
              <div className="mb-4">
                <div className="text-xs text-alukas-muted mb-0.5">
                  {price.kind === "exact"
                    ? "قیمت بر اساس نرخ لحظه‌ای طلای ۱۸ عیار:"
                    : "برآورد قیمت بر اساس نرخ لحظه‌ای طلای ۱۸ عیار:"}
                </div>
                <div className="text-lg font-bold text-brand-secondary">{priceLabel}</div>
              </div>
            ) : (
              <div className="mb-4 text-xs text-brand-text">
                قیمت نهایی این محصول بر اساس وزن دقیق و نرخ لحظه‌ای طلا محاسبه می‌شود.
              </div>
            )}

            <p className="text-xs text-alukas-muted leading-6">
              اطلاعات و وزن‌ها مطابق مشخصات تأمین‌کننده و حدودی هستند؛ وزن دقیق، موجودی
              و قیمت پیش از خرید نهایی تأیید می‌شوند.
            </p>
          </div>

          <div className="pt-5 mt-5 border-t border-alukas-border space-y-2.5">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  addToCart(product);
                  setQuickViewProduct(null);
                }}
                className="flex-1 py-2.5 bg-brand-secondary text-brand-primary text-xs font-bold hover:bg-brand-secondary-light transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>افزودن به سبد خرید</span>
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`px-3.5 border border-alukas-border flex items-center justify-center transition-colors ${
                  wished
                    ? "text-red-400 border-red-400/40 bg-red-950/30"
                    : "text-white hover:border-brand-secondary"
                }`}
                aria-label="علاقه‌مندی"
              >
                <Heart className={`w-4 h-4 ${wished ? "fill-current" : ""}`} />
              </button>
            </div>
            <Link
              href={`/product/${product.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="block text-center text-xs text-brand-secondary hover:text-white underline underline-offset-4 py-1"
            >
              مشاهده صفحه کامل محصول و جزئیات محاسبه قیمت
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
