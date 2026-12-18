"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import { useStore } from "@/context/StoreContext";
import { useOverlay } from "@/hooks/useOverlay";

const MOBILE_MAIN_LINKS = [
  { label: "صفحه اصلی", href: "/" },
  { label: "فروشگاه همه محصولات", href: "/shop" },
  { label: "فروش طلای دست دوم", href: "/sell-used-gold" },
  { label: "علاقه‌مندی‌ها", href: "/wishlist" },
  { label: "سبد خرید", href: "/cart" },
  { label: "درباره مهرآوا", href: "/about-us" },
  { label: "تماس با ما", href: "/contact" },
];

export function MobileMenu() {
  const { isMobileMenuOpen, setMobileMenuOpen, categories } = useStore();
  const [activeTab, setActiveTab] = useState<"menu" | "categories">("menu");

  const { mounted, state } = useOverlay(isMobileMenuOpen, () => setMobileMenuOpen(false));
  if (!mounted) return null;

  return (
    <div data-state={state} className="ov-root fixed inset-0 z-[70] flex" role="dialog" aria-modal="true" aria-label="منو">
      <div className="ov-backdrop" onClick={() => setMobileMenuOpen(false)} />
      <aside className="ov-panel-start relative z-10 w-80 max-w-[85vw] bg-brand-primary text-white h-full flex flex-col shadow-2xl border-l border-alukas-border">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-alukas-border bg-brand-primary-dark text-white">
          <img
            src="/images/brand/logo.png"
            alt="مهرآوا"
            className="h-8 w-auto object-contain"
          />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="بستن منو"
            className="p-1 text-brand-text hover:text-brand-secondary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-alukas-border text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveTab("menu")}
            className={`py-3 text-center transition-colors ${
              activeTab === "menu"
                ? "bg-brand-primary text-brand-secondary border-b-2 border-brand-secondary font-bold"
                : "bg-brand-primary-dark text-alukas-muted"
            }`}
          >
            منوی اصلی
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("categories")}
            className={`py-3 text-center transition-colors ${
              activeTab === "categories"
                ? "bg-brand-primary text-brand-secondary border-b-2 border-brand-secondary font-bold"
                : "bg-brand-primary-dark text-alukas-muted"
            }`}
          >
            دسته‌بندی‌ها
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "menu" ? (
            <ul className="divide-y divide-alukas-border">
              {MOBILE_MAIN_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-5 py-3.5 text-sm text-brand-text hover:bg-surface-elevated hover:text-brand-secondary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="divide-y divide-alukas-border">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/product-category/${encodeURIComponent(cat.slug)}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-5 py-3 text-sm text-brand-text hover:bg-surface-elevated hover:text-brand-secondary transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-8 h-8 rounded-full object-cover border border-brand-secondary/40 bg-black"
                      />
                      <span>{cat.name}</span>
                    </span>
                    <span className="text-xs text-alukas-muted">
                      {toPersianDigits(cat.count)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-4 border-t border-alukas-border bg-brand-primary-dark text-xs text-brand-secondary text-center">
          گالری طلا و جواهر مهرآوا · تضمین اصالت ۱۸ عیار
        </div>
      </aside>
    </div>
  );
}
