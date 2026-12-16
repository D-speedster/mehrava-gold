"use client";

import React from "react";
import Link from "next/link";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import { formatTomanFa } from "@/lib/persian";
import { priceFrom } from "@/lib/price";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
  viewMode?: "grid" | "list";
}

export function ProductCard({ product, viewMode = "grid" }: ProductCardProps) {
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    setQuickViewProduct,
  } = useStore();

  const wished = isInWishlist(product.id);
  const hoverImage = product.hoverImage;
  const { price } = product;
  const amount = priceFrom(price);

  if (viewMode === "list") {
    return (
      <div className="pls-product-inner">
        {/* Row layout lives on an inner div: .pls-product-inner sets flex-direction: column. */}
        <div className="p-3 sm:p-4 flex flex-row gap-4 sm:gap-5">
          <div className="pls-product-image w-28 sm:w-44 self-start shrink-0 rounded">
            <Link href={`/product/${product.slug}`} className="block w-full h-full">
              <img src={product.image} alt={product.title} loading="lazy" className="front-image w-full h-full object-cover" />
            </Link>
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
            <div>
              <Link
                href={`/product-category/${encodeURIComponent(product.categorySlug)}`}
                className="text-[11px] text-alukas-muted hover:text-brand-secondary"
              >
                {product.category}
              </Link>
              <h3 className="text-sm sm:text-base font-heading-bold text-white mt-0.5 mb-1 line-clamp-2">
                <Link href={`/product/${product.slug}`} className="hover:text-brand-secondary">
                  {product.title}
                </Link>
              </h3>
              {product.weightText && <p className="text-xs text-alukas-muted">وزن: {product.weightText}</p>}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-alukas-border">
              <div>
                <div className="text-sm font-bold text-brand-secondary">
                  {price.kind === "exact"
                    ? formatTomanFa(price.amount)
                    : price.kind === "estimate"
                      ? `حدودی ${formatTomanFa(price.min)}`
                      : "استعلام قیمت روز"}
                </div>
                <div className="text-[11px] text-alukas-muted">کد: {product.sku}</div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`pls-card-btn ${wished ? "text-red-400" : ""}`}
                  aria-label={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
                >
                  <Heart className={`w-4 h-4 ${wished ? "fill-current" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  className="h-8 px-4 rounded-sm bg-brand-secondary text-brand-primary text-xs font-bold hover:bg-brand-secondary-light transition-colors flex items-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>افزودن به سبد</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // One badge at most keeps the photo clean: «جدید» wins over «منتخب».
  const badge = product.isNew ? "جدید" : product.isFeatured ? "منتخب" : null;

  return (
    <div className="product group h-full">
      <div className="pls-product-inner h-full">
        <div className="pls-product-image">
          {badge && (
            <span className="absolute top-2 right-2 z-10 pointer-events-none rounded-sm bg-black/60 px-2 py-0.5 text-[10px] font-medium text-brand-secondary backdrop-blur-sm">
              {badge}
            </span>
          )}

          <Link href={`/product/${product.slug}`} className="block w-full h-full">
            <img
              src={product.image}
              alt={product.title}
              loading="lazy"
              className="front-image w-full h-full object-cover"
            />
            {hoverImage && (
              <img
                src={hoverImage}
                alt={`${product.title} - نمای دوم`}
                loading="lazy"
                className="hover-image w-full h-full object-cover"
              />
            )}
          </Link>

          {/* Wishlist always; quick view only where hover exists (desktop). */}
          <div className="pls-product-buttons">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              title={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
              aria-label={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
              className={`pls-card-btn ${wished ? "text-red-400" : ""}`}
            >
              <Heart className={`w-4 h-4 ${wished ? "fill-current" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => setQuickViewProduct(product)}
              title="نمایش سریع"
              aria-label="نمایش سریع"
              className="pls-card-btn hidden lg:flex"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center text-center px-3 pt-3 pb-3.5 gap-0.5">
          <Link
            href={`/product-category/${encodeURIComponent(product.categorySlug)}`}
            className="text-[11px] text-alukas-muted hover:text-brand-secondary transition-colors"
          >
            {product.category || "\u00a0"}
          </Link>

          <h3 className="w-full text-xs sm:text-[13px] font-medium text-white line-clamp-1">
            <Link href={`/product/${product.slug}`} className="hover:text-brand-secondary transition-colors">
              {product.title}
            </Link>
          </h3>

          {/* Always one line, so every card in a row has the same height. */}
          <div className="w-full text-[11px] text-alukas-muted line-clamp-1">
            {product.weightText ? `وزن: ${product.weightText}` : "\u00a0"}
          </div>

          {/* Price; on desktop hover it slides to «add to cart». */}
          <div className="relative h-8 mt-auto pt-1 w-full overflow-hidden">
            <div className="transition-transform duration-300 lg:group-hover:-translate-y-8">
              <div className="h-8 flex items-baseline justify-center gap-1 whitespace-nowrap text-brand-secondary">
                {amount === null ? (
                  <span className="text-xs sm:text-[13px] font-bold">استعلام قیمت روز</span>
                ) : (
                  <>
                    {price.kind === "estimate" && <span className="text-[10px] text-alukas-muted">حدودی</span>}
                    <span className="text-[13px] sm:text-sm font-bold">{formatTomanFa(amount).replace(" تومان", "")}</span>
                    <span className="text-[10px] text-alukas-muted">تومان</span>
                  </>
                )}
              </div>
              <div className="h-8 hidden lg:flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  className="text-xs font-bold text-white hover:text-brand-secondary flex items-center gap-1.5 transition-colors"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>افزودن به سبد خرید</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
