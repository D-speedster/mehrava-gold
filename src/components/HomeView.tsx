"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Coins, Sparkles } from "lucide-react";
import { HeroSlider } from "@/components/HeroSlider";
import { ProductCard } from "@/components/ProductCard";
import { toPersianDigits } from "@/lib/persian";
import type { CategoryInfo, Product } from "@/types/product";

export interface HomeTab {
  label: string;
  products: Product[];
}

interface HomeViewProps {
  categories: CategoryInfo[];
  newArrivals: Product[];
  /** Featured-products tabs; the first one is selected initially. */
  tabs: HomeTab[];
  totalCount: number;
}

export function HomeView({ categories, newArrivals, tabs, totalCount }: HomeViewProps) {
  const countOf = (slug: string) => categories.find((c) => c.slug === slug)?.count ?? 0;
  const [activeTab, setActiveTab] = useState(tabs[0]?.label ?? "");
  const tabbedProducts = tabs.find((t) => t.label === activeTab)?.products ?? [];

  return (
    <div className="bg-brand-primary text-brand-text">
      {/* 1. Hero Slider */}
      <HeroSlider />

      {/* 2. Shop by Category (Deep Teal #062B35) */}
      <section className="py-12 lg:py-16 bg-brand-primary">
        <div className="pls-container">
          <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <span className="text-xs font-medium text-alukas-muted block mb-1">
                دسته‌بندی‌های گالری
              </span>
              <h2 className="text-xl sm:text-2xl font-heading-bold text-brand-secondary">
                خرید بر اساس دسته‌بندی
              </h2>
            </div>
            <Link
              href="/shop"
              className="shrink-0 text-xs font-medium text-brand-secondary hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>مشاهده همه</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/product-category/${encodeURIComponent(cat.slug)}`}
                className="group text-center block"
              >
                <div className="aspect-square overflow-hidden rounded-md bg-brand-primary-dark border border-brand-secondary/20 group-hover:border-brand-secondary/60 transition-colors mb-2.5 relative">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-xs sm:text-sm font-heading-bold text-white group-hover:text-brand-secondary transition-colors leading-6">
                  {cat.name}
                </h3>
                <span className="text-[11px] sm:text-xs text-alukas-muted">
                  {toPersianDigits(cat.count)} محصول
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. New Arrivals (Darker Teal #041E25 + White Product Cards) */}
      <section className="py-10 lg:py-14 bg-brand-primary-dark border-y border-alukas-border">
        <div className="pls-container">
          <div className="text-center max-w-xl mx-auto mb-7 sm:mb-10">
            <span className="text-xs font-medium text-alukas-muted block mb-1">
              تازه‌های ویترین مهرآوا
            </span>
            <h2 className="text-xl sm:text-3xl font-heading-bold text-brand-secondary">
              جدیدترین زیورآلات طلای ۱۸ عیار
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="text-center mt-9">
            <Link
              href="/shop"
              className="inline-block px-8 py-3 rounded-sm border border-brand-secondary text-brand-secondary text-xs font-bold hover:bg-brand-secondary hover:text-brand-primary transition-colors"
            >
              مشاهده تمامی {toPersianDigits(totalCount)} محصول
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Promotional Split Banners (Deep Teal #062B35) */}
      <section className="py-12 lg:py-16 bg-brand-primary">
        <div className="pls-container grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <Link
            href="/product-category/ست-و-مجموعه"
            className="group relative h-56 sm:h-80 overflow-hidden rounded-md bg-brand-primary-dark border border-brand-secondary/20 block"
          >
            <img
              src="/images/brand/promo-set.jpg"
              alt="ست و مجموعه طلای ۱۸ عیار"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#041E25]/90 via-[#062B35]/35 to-transparent" />
            <div className="absolute bottom-5 right-5 left-5 sm:bottom-6 sm:right-6 sm:left-6 text-white">
              <span className="text-xs text-brand-secondary font-medium block mb-1">
                انتخابی لوکس برای هدیه و مجالس
              </span>
              <h3 className="text-xl sm:text-2xl font-heading-bold mb-2 text-white">
                ست و نیم‌ست‌های طلای ۱۸ عیار
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs border-b border-brand-secondary pb-0.5 text-brand-secondary group-hover:text-white group-hover:border-white transition-colors">
                <span>مشاهده {toPersianDigits(countOf("ست-و-مجموعه"))} مدل</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          <Link
            href="/product-category/دستبند-و-النگو"
            className="group relative h-56 sm:h-80 overflow-hidden rounded-md bg-brand-primary-dark border border-brand-secondary/20 block"
          >
            <img
              src="/images/brand/promo-bracelet.jpg"
              alt="دستبند و النگو طلای ۱۸ عیار"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#041E25]/90 via-[#062B35]/35 to-transparent" />
            <div className="absolute bottom-5 right-5 left-5 sm:bottom-6 sm:right-6 sm:left-6 text-white">
              <span className="text-xs text-brand-secondary font-medium block mb-1">
                طراحی‌های مدرن و ظریف
              </span>
              <h3 className="text-xl sm:text-2xl font-heading-bold mb-2 text-white">
                دستبند و النگوهای کلکسیون مهرآوا
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs border-b border-brand-secondary pb-0.5 text-brand-secondary group-hover:text-white group-hover:border-white transition-colors">
                <span>مشاهده {toPersianDigits(countOf("دستبند-و-النگو"))} مدل</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 5. Featured Products with Category Tabs (Darker Teal #041E25 + White Product Cards) */}
      <section className="py-10 lg:py-14 bg-brand-primary-dark border-y border-alukas-border">
        <div className="pls-container">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <span className="text-xs font-medium text-alukas-muted block mb-1">
                انتخاب مشتریان مهرآوا
              </span>
              <h2 className="text-xl sm:text-2xl font-heading-bold text-brand-secondary">
                محصولات برگزیده گالری
              </h2>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-[15px] px-[15px] md:mx-0 md:px-0 md:flex-wrap">
              {tabs.map(({ label: tab }) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`shrink-0 rounded-sm px-4 py-1.5 text-xs font-medium transition-colors border ${
                    activeTab === tab
                      ? "bg-brand-secondary text-brand-primary border-brand-secondary font-bold"
                      : "bg-brand-primary text-brand-text border-alukas-border hover:border-brand-secondary hover:text-brand-secondary"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {tabbedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Sell Used Gold Feature Banner (Deep Teal #062B35 with Darker Card) */}
      <section className="py-12 bg-brand-primary">
        <div className="pls-container">
          <div className="rounded-md bg-brand-primary-dark border border-brand-secondary/20 text-white grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
            <div className="lg:col-span-7 p-6 sm:p-12 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 text-brand-secondary text-xs font-medium mb-3">
                <Coins className="w-4 h-4" />
                <span>سرویس اختصاصی گالری مهرآوا</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-heading-bold mb-4 leading-snug text-brand-secondary">
                فروش آنلاین طلای دست دوم با بالاترین قیمت روز
              </h2>
              <p className="text-sm text-brand-text leading-7 mb-6 max-w-xl">
                طلای ۱۸ عیار خود را بدون واسطه و با قیمت‌گذاری شفاف بر اساس نرخ لحظه‌ای
                اتحادیه به گالری مهرآوا بفروشید. ثبت درخواست آنلاین، کارشناسی سریع و
                تسویه فوری.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/sell-used-gold"
                  className="px-7 py-3 rounded-sm bg-brand-secondary text-brand-primary text-xs sm:text-sm font-bold hover:bg-brand-secondary-light transition-colors"
                >
                  ثبت درخواست فروش طلا
                </Link>
                <Link
                  href="/contact"
                  className="px-6 py-3 rounded-sm border border-brand-secondary/60 text-white text-xs sm:text-sm hover:bg-brand-secondary hover:text-brand-primary transition-colors"
                >
                  مشاوره تلفنی
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 h-52 sm:h-64 lg:h-auto relative">
              <img
                src="/images/brand/promo-dark.jpg"
                alt="فروش طلای دست دوم به مهرآوا"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Lookbook / Inspiration Grid */}
      <section className="py-10 lg:py-14 bg-brand-primary">
        <div className="pls-container">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-alukas-muted mb-1">
              <Sparkles className="w-3.5 h-3.5 text-brand-secondary" />
              <span>گالری تصاویر مهرآوا</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-heading-bold text-brand-secondary">
              الهام‌بخش استایل روزمره و مجلسی شما
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <Link
              href="/product-category/انگشتر"
              className="aspect-square overflow-hidden rounded-md group relative bg-brand-primary-dark border border-brand-secondary/20"
            >
              <img
                src="/images/brand/promo-ring.jpg"
                alt="انگشتر مهرآوا"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
            <Link
              href="/product-category/دستبند-و-النگو"
              className="aspect-square overflow-hidden rounded-md group relative bg-brand-primary-dark border border-brand-secondary/20"
            >
              <img
                src="/images/brand/featured-bracelet.jpg"
                alt="دستبند مهرآوا"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
            <Link
              href="/product-category/ست-و-مجموعه"
              className="aspect-square overflow-hidden rounded-md group relative bg-brand-primary-dark border border-brand-secondary/20"
            >
              <img
                src="/images/brand/promo-set.jpg"
                alt="ست و مجموعه مهرآوا"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
            <Link
              href="/product-category/گردنبند"
              className="aspect-square overflow-hidden rounded-md group relative bg-brand-primary-dark border border-brand-secondary/20"
            >
              <img
                src="/images/brand/promo-bracelet.jpg"
                alt="گردنبند و دستبند مهرآوا"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
