"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    id: 1,
    badge: "کلکسیون ویژه مهرآوا",
    title: "درخشش اصیل طلای ۱۸ عیار",
    subtitle:
      "طراحی‌های ماندگار با الهام از هنر ایرانی، همراه با فاکتور رسمی و قیمت‌گذاری شفاف بر اساس نرخ لحظه‌ای طلا",
    ctaText: "مشاهده کلکسیون",
    ctaHref: "/shop",
    secondaryText: "ست و مجموعه",
    secondaryHref: "/product-category/ست-و-مجموعه",
    image: "/images/brand/hero-sapphire.png",
  },
  {
    id: 2,
    badge: "ظرافت بی‌همتا",
    title: "انگشترهای خاص و مجلسی",
    subtitle:
      "بیش از ۱۱۰ مدل انگشتر طلای ۱۸ عیار با تنوع وزن و طراحی برای سلیقه‌های مدرن و کلاسیک",
    ctaText: "مشاهده انگشترها",
    ctaHref: "/product-category/انگشتر",
    secondaryText: "فروش طلای دست دوم",
    secondaryHref: "/sell-used-gold",
    image: "/images/brand/hero-ruby.png",
  },
];

export function HeroSlider() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[current];

  return (
    <section className="relative w-full bg-brand-primary overflow-hidden border-b border-alukas-border">
      <div className="relative h-[480px] sm:h-[500px] lg:h-[560px]">
        {SLIDES.map((s, idx) => (
          <div
            key={s.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === current ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <img
              src={s.image}
              alt={s.title}
              className="w-full h-full object-cover object-center"
            />
            {/* Phones: text sits at the bottom, so fade from the bottom; larger screens: from the text side. */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#062B35] via-[#062B35]/75 to-transparent sm:bg-gradient-to-l sm:from-[#062B35]/92 sm:via-[#062B35]/60" />
          </div>
        ))}

        {/* Content */}
        <div className="relative z-20 pls-container h-full flex items-end pb-14 sm:items-center sm:pb-0">
          <div className="max-w-xl text-white">
            <span className="inline-block px-3 py-1 mb-3 sm:mb-4 rounded-sm text-[11px] sm:text-xs font-medium bg-brand-secondary/15 text-brand-secondary border border-brand-secondary/45">
              {slide.badge}
            </span>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-heading-bold leading-tight mb-3 sm:mb-4 text-white">
              {slide.title}
            </h1>
            <p className="text-xs sm:text-base text-brand-text leading-6 sm:leading-7 mb-5 sm:mb-7 max-w-lg">
              {slide.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={slide.ctaHref}
                className="px-6 sm:px-7 py-2.5 sm:py-3 rounded-sm bg-brand-secondary text-brand-primary text-xs sm:text-sm font-bold hover:bg-brand-secondary-light transition-colors"
              >
                {slide.ctaText}
              </Link>
              <Link
                href={slide.secondaryHref}
                className="px-6 sm:px-7 py-2.5 sm:py-3 rounded-sm border border-brand-secondary/60 text-white text-xs sm:text-sm font-medium hover:bg-brand-secondary hover:text-brand-primary transition-colors"
              >
                {slide.secondaryText}
              </Link>
            </div>
          </div>
        </div>

        {/* Controls */}
        <button
          type="button"
          onClick={() =>
            setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
          }
          aria-label="اسلاید قبلی"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-brand-primary-dark/70 hover:bg-brand-secondary text-white hover:text-brand-primary items-center justify-center transition-colors border border-brand-secondary/30"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => setCurrent((prev) => (prev + 1) % SLIDES.length)}
          aria-label="اسلاید بعدی"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-brand-primary-dark/70 hover:bg-brand-secondary text-white hover:text-brand-primary items-center justify-center transition-colors border border-brand-secondary/30"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`اسلاید ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === current
                  ? "w-7 bg-brand-secondary"
                  : "w-2 bg-white/45 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
