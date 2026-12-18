"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Heart,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  Sparkles,
  User,
} from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import { useStore } from "@/context/StoreContext";
import { HeaderRate } from "@/components/HeaderRate";
import { telHref } from "@/lib/site-settings";

const PRIMARY_NAV = [
  { label: "صفحه اصلی", href: "/" },
  { label: "فروشگاه", href: "/shop" },
  { label: "انگشتر", href: "/product-category/انگشتر" },
  { label: "ست و مجموعه", href: "/product-category/ست-و-مجموعه" },
  { label: "گردنبند", href: "/product-category/گردنبند" },
  { label: "دستبند و النگو", href: "/product-category/دستبند-و-النگو" },
  { label: "فروش طلای دست دوم", href: "/sell-used-gold", highlight: true },
  { label: "تماس با ما", href: "/contact" },
];

export function Header() {
  const {
    categories,
    cartCount,
    wishlistIds,
    setMiniCartOpen,
    setSearchOpen,
    setMobileMenuOpen,
    site,
    headerRateEnabled,
  } = useStore();

  const [isSticked, setIsSticked] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 200;
      setIsSticked((prev) => (prev === next ? prev : next));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // "/" or Ctrl+K opens search on desktop, as on most modern shops.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  return (
    <header
      id="header"
      // Phones: plain CSS sticky (no layout jump). Desktop: only the main row sticks, see below.
      className="pls-site-header sticky top-0 z-50 lg:static bg-brand-primary text-white border-b border-alukas-border"
    >
      {/* Topbar — Desktop (Darker Teal #041E25) */}
      {site.header.showTopbar && (
      <div className="pls-header-topbar hidden lg:block bg-brand-primary-dark text-brand-text text-xs border-b border-alukas-border">
        <div className="pls-container flex items-center justify-between py-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-secondary" />
              <span>{site.header.topbarText}</span>
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link
              href="/sell-used-gold"
              className="text-brand-secondary hover:text-white transition-colors font-medium"
            >
              فروش آنلاین طلای دست دوم
            </Link>
            <span className="opacity-25">|</span>
            <Link
              href="/about-us"
              className="hover:text-brand-secondary transition-colors"
            >
              درباره مهرآوا
            </Link>
            <span className="opacity-25">|</span>
            <a
              href={telHref(site.contact.phone) || "/contact"}
              className="flex items-center gap-1 hover:text-brand-secondary transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-brand-secondary" />
              <span>پشتیبانی و مشاوره</span>
            </a>
          </div>
        </div>
      </div>
      )}

      {/* Main Header — Desktop (Deep Teal #062B35) */}
      <div
        className={`pls-header-main hidden lg:block bg-brand-primary transition-all ${
          isSticked ? "pls-header-sticked" : ""
        }`}
      >
        <div className="pls-container flex items-center gap-8 py-3">
          <Link href="/" className="shrink-0">
            <img src="/images/brand/logo.png" alt="گالری طلا و جواهر مهرآوا" className="h-11 w-auto object-contain" />
          </Link>

          {/* Opens the search panel; a real field look, so it reads as search at a glance. */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="group flex h-11 flex-1 max-w-xl mx-auto items-center gap-3 rounded-full border border-brand-secondary/25 bg-brand-primary-dark/70 px-4 text-right transition-colors hover:border-brand-secondary/60"
          >
            <Search className="h-4 w-4 text-brand-secondary" />
            <span className="flex-1 text-[13px] text-alukas-muted group-hover:text-brand-text">
              جستجوی انگشتر، گردنبند یا کد محصول
            </span>
            <kbd className="rounded border border-alukas-border px-1.5 py-0.5 font-sans text-[11px] text-alukas-muted">/</kbd>
          </button>

          {/* Left in RTL: live rate, account, wishlist, cart */}
          <div className="flex shrink-0 items-center gap-5 text-white">
            {headerRateEnabled && <HeaderRate />}

            <Link
              href="/about-us"
              title="درباره مهرآوا"
              className="flex items-center gap-1.5 text-xs text-brand-text hover:text-brand-secondary transition-colors"
            >
              <User className="w-5 h-5 stroke-[1.6]" />
            </Link>

            <Link
              href="/wishlist"
              title="علاقه‌مندی‌ها"
              className="relative flex items-center gap-1 text-brand-text hover:text-brand-secondary transition-colors"
            >
              <Heart className="w-5 h-5 stroke-[1.6]" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-2 -left-2 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-secondary text-brand-primary font-bold text-[10px] flex items-center justify-center">
                  {toPersianDigits(wishlistIds.length)}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMiniCartOpen(true)}
              aria-label="سبد خرید"
              className="relative flex items-center gap-1.5 text-brand-text hover:text-brand-secondary transition-colors"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.6]" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -left-2 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-secondary text-brand-primary font-bold text-[10px] flex items-center justify-center">
                  {toPersianDigits(cartCount)}
                </span>
              )}
              <span className="text-xs hidden xl:inline mr-1 whitespace-nowrap">سبد خرید</span>
            </button>
          </div>
        </div>
      </div>

      {/* Holds the main row's place while it is fixed, so the page does not jump. */}
      {isSticked && <div aria-hidden className="hidden lg:block h-[68px]" />}

      {/* Navigation Bar — Desktop (Deep Teal #062B35) */}
      <div className="pls-header-navigation hidden lg:block border-t border-alukas-border bg-brand-primary">
        <div className="pls-container flex items-center justify-between">
          {/* Categories Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCatOpen((v) => !v)}
              className="flex items-center gap-2.5 bg-brand-secondary text-brand-primary px-5 py-3 text-xs font-bold hover:bg-brand-secondary-light transition-colors justify-between xl:min-w-[220px]"
            >
              <span className="flex items-center gap-2">
                <Menu className="w-4 h-4 text-brand-primary" />
                <span>دسته‌بندی محصولات</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  catOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {catOpen && (
              <div className="absolute right-0 top-full w-64 bg-brand-primary-dark border border-brand-secondary/35 shadow-2xl z-40">
                <ul className="divide-y divide-alukas-border">
                  {categories.map((cat) => (
                    <li key={cat.slug}>
                      <Link
                        href={`/product-category/${encodeURIComponent(cat.slug)}`}
                        onClick={() => setCatOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-xs text-brand-text hover:bg-surface-elevated hover:text-brand-secondary transition-colors"
                      >
                        <span className="flex items-center gap-2.5">
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="w-7 h-7 object-cover rounded-full border border-brand-secondary/40 bg-black"
                          />
                          <span>{cat.name}</span>
                        </span>
                        <span className="text-[11px] text-alukas-muted">
                          {toPersianDigits(cat.count)}
                        </span>
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/shop"
                      onClick={() => setCatOpen(false)}
                      className="block px-4 py-2.5 text-xs font-bold text-brand-secondary hover:bg-surface-elevated text-center"
                    >
                      مشاهده همه محصولات ({toPersianDigits(categories.reduce((n, c) => n + c.count, 0))})
                    </Link>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Primary Menu */}
          <nav aria-label="منوی اصلی" className="flex items-center gap-4 xl:gap-6">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap py-3 text-[13px] font-medium transition-colors border-b-2 border-transparent hover:border-brand-secondary ${
                  item.highlight
                    ? "text-brand-secondary font-bold"
                    : "text-white hover:text-brand-secondary"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right/End info */}
          <div className="hidden xl:flex text-xs text-alukas-muted items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-secondary inline-block" />
            <span>ارسال بیمه‌شده سراسری</span>
          </div>
        </div>
      </div>

      {/* Mobile Header */}
      <div
        className={`pls-header-mobile flex flex-wrap lg:hidden items-center justify-between px-4 py-2.5 bg-brand-primary text-white transition-shadow duration-300 ${
          isSticked ? "shadow-[0_8px_24px_rgba(0,0,0,0.35)]" : ""
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="باز کردن منو"
            className="p-1.5 text-white hover:text-brand-secondary"
          >
            <Menu className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="جستجو"
            className="p-1.5 text-white hover:text-brand-secondary"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>

        <Link href="/" className="flex items-center justify-center">
          <img
            src="/images/brand/logo.png"
            alt="مهرآوا"
            className="h-9 w-auto object-contain"
          />
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/wishlist"
            aria-label="علاقه‌مندی‌ها"
            className="relative p-1.5 text-white hover:text-brand-secondary"
          >
            <Heart className="w-5 h-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-0 left-0 min-w-[16px] h-[16px] rounded-full bg-brand-secondary text-brand-primary font-bold text-[9px] flex items-center justify-center">
                {toPersianDigits(wishlistIds.length)}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMiniCartOpen(true)}
            aria-label="سبد خرید"
            className="relative p-1.5 text-white hover:text-brand-secondary"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-0 left-0 min-w-[16px] h-[16px] rounded-full bg-brand-secondary text-brand-primary font-bold text-[9px] flex items-center justify-center">
                {toPersianDigits(cartCount)}
              </span>
            )}
          </button>
        </div>

        {/* Live rate stays visible on phones too, also when the header is sticky. */}
        {headerRateEnabled && (
          <div className="basis-full pt-2.5 flex justify-center">
            <HeaderRate className="w-full justify-center" />
          </div>
        )}
      </div>
    </header>
  );
}
