"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Mail, MapPin, Phone, ShieldCheck, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { toPersianDigits } from "@/lib/persian";

export function Footer() {
  const { categories } = useStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer
      id="footer"
      className="pls-site-footer bg-brand-primary-dark text-brand-text border-t border-alukas-border mt-12 pb-16 lg:pb-0"
    >
      {/* Features Box Strip */}
      <div className="border-b border-alukas-border bg-brand-primary">
        <div className="pls-container grid grid-cols-2 lg:grid-cols-4 gap-6 py-8">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-brand-primary-dark border border-brand-secondary/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-brand-secondary" />
            </div>
            <div>
              <div className="text-sm font-heading-bold text-white">
                تضمین اصالت ۱۸ عیار
              </div>
              <div className="text-xs text-alukas-muted">
                عیار استاندارد ۷۵۰ با کد معتبر
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-brand-primary-dark border border-brand-secondary/40 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-brand-secondary" />
            </div>
            <div>
              <div className="text-sm font-heading-bold text-white">
                فاکتور رسمی گالری
              </div>
              <div className="text-xs text-alukas-muted">
                ارائه فاکتور معتبر به نام خریدار
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-brand-primary-dark border border-brand-secondary/40 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 text-brand-secondary" />
            </div>
            <div>
              <div className="text-sm font-heading-bold text-white">
                ارسال بیمه‌شده سراسری
              </div>
              <div className="text-xs text-alukas-muted">
                بسته‌بندی لوکس و ارسال مطمئن
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-brand-primary-dark border border-brand-secondary/40 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-brand-secondary" />
            </div>
            <div>
              <div className="text-sm font-heading-bold text-white">
                خرید طلای دست دوم
              </div>
              <div className="text-xs text-alukas-muted">
                قیمت‌گذاری شفاف بر اساس نرخ روز
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter Subscribe Band */}
      <div className="footer-subscribe bg-brand-primary-dark border-b border-alukas-border py-12">
        <div className="pls-container text-center max-w-xl mx-auto">
          <h3 className="text-2xl font-heading-bold text-brand-secondary mb-2">
            عضویت در خبرنامه گالری مهرآوا
          </h3>
          <p className="text-sm text-brand-text mb-6">
            از جدیدترین کلکسیون‌ها، پیشنهادهای ویژه و تغییرات نرخ طلا مطلع شوید.
          </p>
          <form
            onSubmit={handleSubscribe}
            className="flex w-full border border-brand-secondary/40 bg-brand-primary focus-within:border-brand-secondary transition-colors"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ایمیل خود را وارد کنید..."
              className="flex-1 bg-transparent px-4 py-3 text-xs text-white placeholder:text-alukas-muted outline-none"
            />
            <button
              type="submit"
              className="px-7 py-3 bg-brand-secondary text-brand-primary text-xs font-bold hover:bg-brand-secondary-light transition-colors shrink-0"
            >
              عضویت
            </button>
          </form>
          {subscribed && (
            <span className="block mt-3 text-xs text-brand-secondary font-medium">
              ایمیل شما با موفقیت ثبت شد.
            </span>
          )}
        </div>
      </div>

      {/* Main Footer Widgets */}
      <div className="pls-footer-main py-12 bg-brand-primary-dark">
        <div className="pls-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div>
            <Link href="/" className="inline-block mb-4">
              <img
                src="/images/brand/logo.png"
                alt="گالری طلا و جواهر مهرآوا"
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-alukas-muted leading-7 mb-4">
              گالری طلا و جواهر مهرآوا با ارائه کلکسیونی منتخب از زیورآلات طلای ۱۸ عیار،
              ترکیبی از ظرافت طراحی مدرن و اصالت هنر ایرانی را به شما هدیه می‌دهد.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-sm font-heading-bold text-brand-secondary mb-4">
              دسترسی سریع
            </h4>
            <ul className="space-y-2.5 text-xs text-brand-text">
              <li>
                <Link href="/shop" className="hover:text-brand-secondary transition-colors">
                  فروشگاه محصولات
                </Link>
              </li>
              <li>
                <Link href="/sell-used-gold" className="hover:text-brand-secondary transition-colors">
                  فروش طلای دست دوم
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-brand-secondary transition-colors">
                  لیست علاقه‌مندی‌ها
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-brand-secondary transition-colors">
                  سبد خرید
                </Link>
              </li>
              <li>
                <Link href="/about-us" className="hover:text-brand-secondary transition-colors">
                  درباره مهرآوا
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand-secondary transition-colors">
                  تماس با ما
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Categories */}
          <div>
            <h4 className="text-sm font-heading-bold text-brand-secondary mb-4">
              دسته‌بندی محصولات
            </h4>
            <ul className="space-y-2.5 text-xs text-brand-text">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/product-category/${encodeURIComponent(cat.slug)}`}
                    className="hover:text-brand-secondary transition-colors flex items-center justify-between max-w-[200px]"
                  >
                    <span>{cat.name}</span>
                    <span className="text-alukas-muted">({toPersianDigits(cat.count)})</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div>
            <h4 className="text-sm font-heading-bold text-brand-secondary mb-4">
              اطلاعات تماس
            </h4>
            <ul className="space-y-3 text-xs text-brand-text">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-secondary shrink-0 mt-0.5" />
                <span>تهران — گالری تخصصی طلا و جواهر مهرآوا</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-secondary shrink-0" />
                <span dir="ltr">۰۲۱ - ۲۲۰۰ ۰۰۰۰</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-secondary shrink-0" />
                <span>info@mehrava-gold.ir</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="pls-footer-copyright border-t border-alukas-border py-5 text-center text-xs text-alukas-muted bg-brand-primary-dark">
        <div className="pls-container flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© ۱۴۰۴ گالری طلا و جواهر مهرآوا. تمامی حقوق محفوظ است.</span>
          <span className="text-brand-secondary/80">
            طلای ۱۸ عیار استاندارد · به‌روزرسانی لحظه‌ای نرخ طلا
          </span>
        </div>
      </div>
    </footer>
  );
}
