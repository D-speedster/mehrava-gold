"use client";

import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";

export default function WishlistPage() {
  const { wishlistIds, wishlistProducts: wishedProducts, productsLoading } = useStore();

  return (
    <div className="pb-16 bg-brand-primary text-brand-text">
      <div className="bg-brand-primary-dark border-b border-alukas-border py-8 mb-8">
        <div className="pls-container">
          <h1 className="text-2xl font-heading-bold text-brand-secondary">
            لیست علاقه‌مندی‌ها
          </h1>
        </div>
      </div>

      <div className="pls-container">
        {wishedProducts.length === 0 && productsLoading && wishlistIds.length > 0 ? (
          <div className="py-16 text-center text-xs text-alukas-muted">در حال بارگذاری...</div>
        ) : wishedProducts.length === 0 ? (
          <div className="py-16 text-center border border-alukas-border bg-brand-primary-dark">
            <Heart className="w-12 h-12 text-alukas-muted/40 mx-auto mb-3" />
            <p className="text-sm text-brand-text mb-4">
              هنوز محصولی به علاقه‌مندی‌های خود اضافه نکرده‌اید.
            </p>
            <Link
              href="/shop"
              className="inline-block px-7 py-2.5 bg-brand-secondary text-brand-primary text-xs font-bold"
            >
              مشاهده فروشگاه
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {wishedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
