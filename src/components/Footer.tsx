"use client";

import Link from "next/link";
import { Award, CheckCircle2, Mail, MapPin, Phone, ShieldCheck, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { toPersianDigits } from "@/lib/persian";
import { TrustSeals, type EnamadConfig } from "@/components/TrustSeals";

export function Footer({ enamad }: { enamad: EnamadConfig }) {
  const { categories } = useStore();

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

      <div className="pls-footer-main py-10 sm:py-12 bg-brand-primary-dark">
        <div className="pls-container grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
          {/* Col 1: Brand */}
          <div className="col-span-2 lg:col-span-1">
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
          <div className="col-span-2 lg:col-span-1">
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

            <h4 className="text-sm font-heading-bold text-brand-secondary mt-7 mb-3">نماد اعتماد</h4>
            <TrustSeals enamad={enamad} />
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
