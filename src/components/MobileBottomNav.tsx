"use client";

import React from "react";
import Link from "next/link";
import { Heart, Home, Search, ShoppingBag, Store } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import { useStore } from "@/context/StoreContext";

export function MobileBottomNav() {
  const { cartCount, wishlistIds, setSearchOpen, setMiniCartOpen } = useStore();

  return (
    <nav
      aria-label="ناوبری سریع موبایل"
      className="pls-mobile-navbar fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-brand-primary-dark border-t border-alukas-border grid grid-cols-5 py-2 text-[10px] text-brand-text shadow-[0_-4px_15px_rgba(0,0,0,0.35)]"
    >
      <Link
        href="/"
        className="flex flex-col items-center justify-center gap-1 hover:text-brand-secondary"
      >
        <Home className="w-4 h-4" />
        <span>خانه</span>
      </Link>

      <Link
        href="/shop"
        className="flex flex-col items-center justify-center gap-1 hover:text-brand-secondary"
      >
        <Store className="w-4 h-4" />
        <span>فروشگاه</span>
      </Link>

      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="flex flex-col items-center justify-center gap-1 hover:text-brand-secondary"
      >
        <Search className="w-4 h-4" />
        <span>جستجو</span>
      </button>

      <Link
        href="/wishlist"
        className="relative flex flex-col items-center justify-center gap-1 hover:text-brand-secondary"
      >
        <Heart className="w-4 h-4" />
        <span>علاقه‌مندی</span>
        {wishlistIds.length > 0 && (
          <span className="absolute top-0 right-4 min-w-[14px] h-[14px] rounded-full bg-brand-secondary text-brand-primary font-bold text-[9px] flex items-center justify-center">
            {toPersianDigits(wishlistIds.length)}
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={() => setMiniCartOpen(true)}
        className="relative flex flex-col items-center justify-center gap-1 hover:text-brand-secondary"
      >
        <ShoppingBag className="w-4 h-4" />
        <span>سبد خرید</span>
        {cartCount > 0 && (
          <span className="absolute top-0 right-4 min-w-[14px] h-[14px] rounded-full bg-brand-secondary text-brand-primary font-bold text-[9px] flex items-center justify-center">
            {toPersianDigits(cartCount)}
          </span>
        )}
      </button>
    </nav>
  );
}
