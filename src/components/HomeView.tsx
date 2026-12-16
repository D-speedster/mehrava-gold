"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { HeroSlider } from "@/components/HeroSlider";
import { ProductCard } from "@/components/ProductCard";
import { toPersianDigits } from "@/lib/persian";
import type { CategoryInfo, Product } from "@/types/product";

interface HomeViewProps {
  categories: CategoryInfo[];
  /** Lightest pieces first — the store's main line. */
  lightGold: Product[];
  lightMaxGrams: number;
  featured: Product[];
}

function SectionHead({ eyebrow, title, href, linkText = "مشاهده همه" }: {
  eyebrow: string;
  title: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-5 sm:mb-8">
      <div>
        <span className="eyebrow mb-1">{eyebrow}</span>
        <h2 className="text-gold font-heading-bold text-xl sm:text-[28px]">{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className="shrink-0 inline-flex items-center gap-1 text-xs text-brand-secondary/90 hover:text-brand-secondary transition-colors pb-1"
        >
          {linkText}
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}

const BANNERS = [
  { href: "/product-category/ست-و-مجموعه", image: "/images/brand/promo-set.jpg", eyebrow: "هدیه و مجلس", title: "ست‌های ظریف" },
  { href: "/product-category/دستبند-و-النگو", image: "/images/brand/promo-bracelet.jpg", eyebrow: "استایل روزمره", title: "دستبند و النگو" },
];

export function HomeView({ categories, lightGold, lightMaxGrams, featured }: HomeViewProps) {
  return (
    <div className="bg-brand-primary text-brand-text">
      <HeroSlider />

      {/* Categories — round tiles, one swipeable row on phones */}
      <section className="gold-glow pt-10 pb-8 sm:pt-14 sm:pb-12">
        <div className="pls-container">
          <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-[15px] px-[15px] sm:justify-center sm:gap-10 sm:mx-0 sm:px-0">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/product-category/${encodeURIComponent(cat.slug)}`}
                className="group shrink-0 flex w-[72px] flex-col items-center gap-2 sm:w-28"
              >
                <span className="block h-[72px] w-[72px] shrink-0 overflow-hidden rounded-full p-[2px] sm:h-28 sm:w-28 bg-gradient-to-b from-brand-secondary-light/80 via-brand-secondary/30 to-brand-secondary/10 transition-shadow duration-300 group-hover:shadow-[0_0_28px_-4px_rgb(var(--rgb-brand-secondary)/0.6)]">
                  <img
                    src={cat.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full rounded-full object-cover bg-black transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
                <span className="text-center text-[12px] leading-5 text-white/90 group-hover:text-brand-secondary sm:text-sm">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Light gold — the main line */}
      {lightGold.length > 0 && (
        <section className="py-8 sm:py-12">
          <div className="pls-container">
            <SectionHead
              eyebrow={`تا ${toPersianDigits(lightMaxGrams)} گرم · طلای ۱۸ عیار`}
              title="طلای سبک"
              href="/shop?sort=light"
            />
            <div className="rail">
              {lightGold.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Two quiet image banners, side by side even on phones */}
      <section className="py-8 sm:py-12">
        <div className="pls-container grid grid-cols-2 gap-3 sm:gap-5">
          {BANNERS.map((b) => (
            <Link
              key={b.href}
              href={b.href}
              className="group relative block aspect-[3/4] overflow-hidden rounded-xl sm:aspect-[16/10]"
            >
              <img
                src={b.image}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-primary-dark/90 via-brand-primary-dark/20 to-transparent" />
              <div className="absolute inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-6">
                <span className="eyebrow">{b.eyebrow}</span>
                <span className="flex items-center justify-between gap-2">
                  <span className="font-heading-bold text-[15px] text-white sm:text-2xl">{b.title}</span>
                  <ArrowLeft className="h-4 w-4 shrink-0 text-brand-secondary transition-transform group-hover:-translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="py-8 sm:py-12">
          <div className="pls-container">
            <SectionHead eyebrow="انتخاب گالری" title="منتخب مهرآوا" href="/shop" />
            <div className="rail">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sell used gold — one compact card */}
      <section className="pt-8 pb-14 sm:pt-12 sm:pb-20">
        <div className="pls-container">
          <div className="gold-glow relative overflow-hidden rounded-2xl border border-brand-secondary/20 bg-brand-primary-dark px-5 py-8 text-center sm:px-12 sm:py-14">
            <span className="eyebrow mb-2">بدون واسطه · بر اساس نرخ روز</span>
            <h2 className="text-gold font-heading-bold text-xl sm:text-3xl mb-3">طلای خود را به ما بفروشید</h2>
            <p className="mx-auto mb-6 max-w-md text-[13px] leading-7 text-brand-text/80 sm:text-sm">
              ثبت آنلاین درخواست، کارشناسی سریع و تسویه فوری در گالری مهرآوا.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Link href="/sell-used-gold" className="btn-gold h-11 px-7 text-sm">
                ثبت درخواست
              </Link>
              <Link href="/contact" className="btn-ghost h-11 px-5 text-sm">
                مشاوره
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
