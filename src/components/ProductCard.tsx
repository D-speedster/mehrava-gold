"use client";

import React from "react";
import Link from "next/link";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import { getHoverImageForProduct } from "@/lib/catalog";
import { calculateEstimatedGoldPrice, formatTomanFa } from "@/lib/persian";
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
    goldRate,
  } = useStore();

  const wished = isInWishlist(product.id);
  const hoverImage = getHoverImageForProduct(product);
  const liveRate = goldRate?.available && goldRate.rate ? goldRate.rate : null;

  const estimatedPrice =
    liveRate && product.weightMin
      ? calculateEstimatedGoldPrice(product.weightMin, liveRate).total
      : null;

  if (viewMode === "list") {
    return (
      <div className="pls-product-inner border border-white/15 p-4 flex flex-col sm:flex-row gap-5 bg-white text-[#062B35] hover:shadow-xl transition-shadow">
        <div className="pls-product-image w-full sm:w-52 shrink-0 bg-white">
          <Link href={`/product/${product.slug}`} className="block w-full h-full">
            <img
              src={product.image}
              alt={product.title}
              loading="lazy"
              className="front-image w-full h-full object-cover"
            />
          </Link>
          {product.isNew && (
            <div className="product-labels absolute top-2.5 right-2.5 flex flex-col gap-1 z-10">
              <span className="px-2 py-0.5 text-[10px] font-medium bg-alukas-new text-white">
                جدید
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col justify-between">
          <div>
            <Link
              href={`/product-category/${encodeURIComponent(product.categorySlug)}`}
              className="text-xs text-[#666666] hover:text-[#062B35]"
            >
              {product.category}
            </Link>
            <h3 className="text-base font-heading-bold text-[#062B35] mt-1 mb-2">
              <Link href={`/product/${product.slug}`} className="hover:text-brand-secondary-dark">
                {product.title}
              </Link>
            </h3>
            <p className="text-xs text-[#555555] line-clamp-2 mb-3">
              {product.weightText ? `وزن حدودی: ${product.weightText}` : product.caption}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#e5e5e5]">
            <div>
              {estimatedPrice ? (
                <div className="text-sm font-bold text-[#062B35]">
                  شروع از {formatTomanFa(estimatedPrice)}
                </div>
              ) : (
                <div className="text-xs font-medium text-[#062B35]">
                  استعلام وزن و قیمت روز
                </div>
              )}
              <div className="text-[11px] text-[#777777]">کد: {product.sku}</div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`p-2 border border-[#e5e5e5] hover:border-[#062B35] transition-colors ${
                  wished ? "text-red-500 border-red-200 bg-red-50" : "text-[#062B35]"
                }`}
                aria-label="افزودن به علاقه‌مندی‌ها"
              >
                <Heart className={`w-4 h-4 ${wished ? "fill-current" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => setQuickViewProduct(product)}
                className="p-2 border border-[#e5e5e5] text-[#062B35] hover:border-[#062B35] transition-colors"
                aria-label="نمایش سریع"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => addToCart(product)}
                className="px-4 py-2 bg-[#062B35] text-white text-xs font-medium hover:bg-[#0a3f4d] transition-colors flex items-center gap-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>افزودن به سبد</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="product group">
      <div className="pls-product-inner bg-white border border-white/10">
        <div className="pls-product-image bg-white">
          {/* Badges */}
          <div className="product-labels absolute top-2.5 right-2.5 flex flex-col gap-1 z-10 pointer-events-none">
            {product.isNew && (
              <span className="px-2 py-0.5 text-[10px] font-medium bg-alukas-new text-white">
                جدید
              </span>
            )}
            {product.isFeatured && (
              <span className="px-2 py-0.5 text-[10px] font-medium bg-[#062B35] text-brand-secondary">
                منتخب
              </span>
            )}
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="woocommerce-LoopProduct-link block w-full h-full"
          >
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

          {/* Slide-in action buttons (Wishlist + Quick View) */}
          <div className="pls-product-buttons">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              title={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
              className={`w-9 h-9 rounded-full bg-white shadow-md border border-[#e5e5e5] flex items-center justify-center transition-colors ${
                wished
                  ? "text-red-500"
                  : "text-[#062B35] hover:bg-[#062B35] hover:text-white"
              }`}
            >
              <Heart className={`w-4 h-4 ${wished ? "fill-current" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => setQuickViewProduct(product)}
              title="نمایش سریع"
              className="w-9 h-9 rounded-full bg-white shadow-md border border-[#e5e5e5] flex items-center justify-center text-[#062B35] hover:bg-[#062B35] hover:text-white transition-colors"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Product Info — White Card with Dark Teal Typography */}
        <div className="pls-product-info pt-3 pb-3 px-2 text-center bg-white">
          <div className="product-cats text-[11px] text-[#777777] mb-1">
            <Link
              href={`/product-category/${encodeURIComponent(product.categorySlug)}`}
              className="hover:text-[#062B35] transition-colors"
            >
              {product.category}
            </Link>
          </div>

          <h3 className="product-title text-xs sm:text-[13px] font-medium text-[#062B35] line-clamp-1 px-1">
            <Link
              href={`/product/${product.slug}`}
              className="hover:text-brand-secondary-dark transition-colors"
            >
              {product.title}
            </Link>
          </h3>

          {product.weightText && (
            <div className="text-[11px] text-[#666666] mt-0.5">
              وزن: {product.weightText}
            </div>
          )}

          {/* Price / Hover Add to Cart Swap */}
          <div className="relative h-8 mt-1.5 overflow-hidden">
            <div className="transition-transform duration-300 group-hover:-translate-y-8">
              <div className="h-8 flex items-center justify-center text-xs font-bold text-[#062B35]">
                {estimatedPrice ? (
                  <span>حدودی {formatTomanFa(estimatedPrice)}</span>
                ) : (
                  <span className="text-[#062B35]">استعلام قیمت روز</span>
                )}
              </div>
              <div className="h-8 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  className="text-xs font-bold text-[#062B35] hover:text-brand-secondary-dark underline underline-offset-4 flex items-center gap-1"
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
