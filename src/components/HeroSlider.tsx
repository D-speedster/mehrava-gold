"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    id: 1,
    badge: "گالری طلا و جواهر مهرآوا",
    title: "طلای ۱۸ عیار با قیمت نرخ روز",
    subtitle:
      "قیمت هر قطعه از وزن و نرخ لحظه‌ای طلا حساب می‌شود و با فاکتور رسمی تحویل می‌گیرید.",
    ctaText: "مشاهده کلکسیون",
    ctaHref: "/shop",
    secondaryText: "ست‌ها",
    secondaryHref: "/product-category/ست-و-مجموعه",
    image: "/images/brand/hero-sapphire.png",
  },
  {
    id: 2,
    badge: "گالری طلا و جواهر مهرآوا",
    title: "انگشتر، از روزمره تا مجلسی",
    subtitle:
      "انگشترهای سبک برای هر روز و مدل‌های نگین‌دار برای مهمانی، همه طلای ۱۸ عیار.",
    ctaText: "مشاهده انگشترها",
    ctaHref: "/product-category/انگشتر",
    secondaryText: "فروش طلا",
    secondaryHref: "/sell-used-gold",
    image: "/images/brand/hero-ruby.png",
  },
];

export function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const touchX = useRef<number | null>(null);
  const go = (dir: 1 | -1) => setCurrent((prev) => (prev + dir + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((prev) => (prev + 1) % SLIDES.length), 6500);
    return () => clearInterval(timer);
  }, [current]); // restart the timer after a manual change

  const slide = SLIDES[current];

  return (
    <section
      className="relative w-full overflow-hidden bg-brand-primary-dark"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) go(dx > 0 ? 1 : -1); // RTL: swipe right = next
      }}
    >
      <div className="relative h-[78svh] min-h-[520px] max-h-[680px] sm:h-[520px] sm:min-h-0 lg:h-[600px]">
        {SLIDES.map((s, idx) => (
          <div
            key={s.id}
            aria-hidden={idx !== current}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${idx === current ? "opacity-100" : "opacity-0"}`}
          >
            <img
              src={s.image}
              alt=""
              decoding="async"
              fetchPriority={idx === 0 ? "high" : "low"}
              // Slow zoom only from tablets up; on phones it competes with the swipe.
              className={`w-full h-full object-cover object-center md:transition-transform md:duration-[7000ms] md:ease-out ${
                idx === current ? "md:scale-105" : "md:scale-100"
              }`}
            />
          </div>
        ))}
        {/* Phones: fade from the bottom where the text sits; larger screens: from the text side. */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-primary-dark via-brand-primary-dark/60 to-transparent sm:bg-gradient-to-l sm:from-brand-primary-dark/95 sm:via-brand-primary-dark/55" />
        {/* Warm light behind the headline */}
        <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 bg-[radial-gradient(closest-side,rgb(var(--rgb-brand-secondary)/0.22),transparent)] sm:top-1/3 sm:bottom-auto" />

        <div className="relative z-10 pls-container h-full flex items-end pb-16 sm:items-center sm:pb-0">
          <div key={slide.id} className="max-w-xl animate-[fadeUp_0.6s_cubic-bezier(0.22,1,0.36,1)_both]">
            <span className="eyebrow mb-2">{slide.badge}</span>
            <h1 className="text-gold font-heading-bold text-[28px] leading-[1.35] sm:text-5xl sm:leading-tight mb-3">
              {slide.title}
            </h1>
            <p className="text-[13px] leading-7 text-brand-text/85 mb-6 max-w-md sm:text-base sm:leading-8">
              {slide.subtitle}
            </p>
            <div className="flex items-center gap-3">
              <Link href={slide.ctaHref} className="btn-gold h-11 px-7 text-sm">
                {slide.ctaText}
              </Link>
              <Link href={slide.secondaryHref} className="btn-ghost h-11 px-5 text-sm">
                {slide.secondaryText}
              </Link>
            </div>
          </div>
        </div>

        {/* Arrows on larger screens only; phones swipe. */}
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="اسلاید قبلی"
          className="hidden lg:flex absolute right-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full border border-brand-secondary/30 text-white/80 hover:text-brand-secondary hover:border-brand-secondary items-center justify-center transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="اسلاید بعدی"
          className="hidden lg:flex absolute left-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full border border-brand-secondary/30 text-white/80 hover:text-brand-secondary hover:border-brand-secondary items-center justify-center transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`اسلاید ${idx + 1}`}
              className={`h-1 rounded-full transition-all duration-500 ${
                idx === current ? "w-8 bg-brand-secondary" : "w-3 bg-white/35"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
