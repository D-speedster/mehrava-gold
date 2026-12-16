"use client";

import Link from "next/link";
import { Award, CheckCircle2, Clock, Mail, MapPin, Phone, ShieldCheck, Smartphone, Truck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { toPersianDigits } from "@/lib/persian";
import { TrustSeals } from "@/components/TrustSeals";
import { SocialLinks } from "@/components/SocialLinks";
import { telHref } from "@/lib/site-settings";

const TRUST_ICONS = [ShieldCheck, Award, Truck, CheckCircle2];

export function Footer() {
  const { categories, site } = useStore();
  const { contact, footer } = site;
  const phoneHref = telHref(contact.phone);
  const mobileHref = telHref(contact.mobile);

  return (
    <footer
      id="footer"
      className="pls-site-footer bg-brand-primary-dark text-brand-text border-t border-alukas-border mt-12 pb-16 lg:pb-0"
    >
      {/* Features Box Strip */}
      <div className="border-b border-alukas-border bg-brand-primary">
        <div className="pls-container grid grid-cols-2 lg:grid-cols-4 gap-6 py-8">
          {footer.trustItems.map((item, i) => {
            const Icon = TRUST_ICONS[i] ?? ShieldCheck;
            if (!item.title) return null;
            return (
              <div key={i} className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-brand-primary-dark border border-brand-secondary/40 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-brand-secondary" />
                </div>
                <div>
                  <div className="text-sm font-heading-bold text-white">{item.title}</div>
                  {item.subtitle && <div className="text-xs text-alukas-muted">{item.subtitle}</div>}
                </div>
              </div>
            );
          })}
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
            {footer.aboutText && <p className="text-xs text-alukas-muted leading-7 mb-4">{footer.aboutText}</p>}
            <SocialLinks social={site.social} />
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
              {contact.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-brand-secondary shrink-0 mt-0.5" />
                  <span className="leading-6">
                    {contact.address}
                    {contact.mapUrl && (
                      <a href={contact.mapUrl} target="_blank" rel="noopener noreferrer" className="mr-2 text-brand-secondary hover:text-white">
                        مسیریابی
                      </a>
                    )}
                  </span>
                </li>
              )}
              {contact.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-brand-secondary shrink-0" />
                  <a href={phoneHref || undefined} dir="ltr" className="hover:text-brand-secondary">
                    {contact.phone}
                  </a>
                </li>
              )}
              {contact.mobile && (
                <li className="flex items-center gap-2.5">
                  <Smartphone className="w-4 h-4 text-brand-secondary shrink-0" />
                  <a href={mobileHref || undefined} dir="ltr" className="hover:text-brand-secondary">
                    {contact.mobile}
                  </a>
                </li>
              )}
              {contact.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-brand-secondary shrink-0" />
                  <a href={`mailto:${contact.email}`} className="hover:text-brand-secondary">
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.workingHours && (
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-brand-secondary shrink-0" />
                  <span>{contact.workingHours}</span>
                </li>
              )}
            </ul>

            <h4 className="text-sm font-heading-bold text-brand-secondary mt-7 mb-3">نماد اعتماد</h4>
            <TrustSeals enamad={site.enamad} />
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="pls-footer-copyright border-t border-alukas-border py-5 text-center text-xs text-alukas-muted bg-brand-primary-dark">
        <div className="pls-container flex flex-col sm:flex-row items-center justify-between gap-2">
          {footer.copyrightText && <span>{footer.copyrightText}</span>}
          {footer.taglineText && <span className="text-brand-secondary/80">{footer.taglineText}</span>}
        </div>
      </div>
    </footer>
  );
}
