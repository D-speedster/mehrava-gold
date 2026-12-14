"use client";

import React, { useState } from "react";
import { ChevronDown, Handshake, Scale, ShieldCheck, Wallet } from "lucide-react";

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: "ارزیابی شفاف",
    desc: "تمام مراحل بررسی وزن، عیار و محاسبه ارزش بر اساس نرخ روز به صورت شفاف به شما توضیح داده می‌شود.",
  },
  {
    icon: Scale,
    title: "کارشناسی تخصصی فیزیکی",
    desc: "سنجش دقیق عیار و وزن نهایی با تجهیزات استاندارد در حضور یا با هماهنگی کامل شما انجام می‌گیرد.",
  },
  {
    icon: Handshake,
    title: "بدون تعهد به پذیرش پیشنهاد",
    desc: "ثبت درخواست و دریافت ارزیابی اولیه هیچ تعهدی ایجاد نمی‌کند و در صورت عدم توافق می‌توانید از فروش انصراف دهید.",
  },
  {
    icon: Wallet,
    title: "فرآیند تسویه شفاف",
    desc: "پس از تأیید کارشناسی فیزیکی و توافق بر سر مبلغ نهایی، پرداخت وجه به حساب معرفی‌شده توسط شما انجام می‌شود.",
  },
];

const FAQ_ITEMS = [
  {
    q: "آیا امکان فروش طلای شکسته یا آسیب‌دیده وجود دارد؟",
    a: "بله. طلای شکسته، لنگه‌به‌لنگه، تغییرشکل‌یافته یا بدون قفل نیز قابل بررسی و خریداری است؛ زیرا ارزش اصلی بر اساس وزن خالص و عیار طلا محاسبه می‌شود.",
  },
  {
    q: "آیا می‌توانم طلای بدون فاکتور را بفروشم؟",
    a: "در درخواست اولیه می‌توانید وضعیت موجود بودن یا نبودن فاکتور را در توضیحات ذکر کنید. کارشناسان مهرآوا در مرحله هماهنگی و کارشناسی حضوری، مدارک احراز هویت و ضوابط قانونی خرید را به شما اطلاع می‌دهند.",
  },
  {
    q: "اگر وزن دقیق طلا را ندانم می‌توانم درخواست ثبت کنم؟",
    a: "بله، وارد کردن وزن در مرحله اول اختیاری است. با ارسال تصاویر واضح می‌توانید درخواست خود را ثبت کنید و وزن دقیق در مرحله کارشناسی فیزیکی اندازه‌گیری خواهد شد.",
  },
  {
    q: "آیا قیمت نمایش‌داده‌شده در سایت قطعی است؟",
    a: "خیر. نرخ روز طلای ۱۸ عیار صرفاً مبنای اطلاع‌رسانی و برآورد اولیه است. قیمت نهایی خرید پس از بررسی فیزیکی، سنجش عیار، وزن خالص بدون سنگ/نگین و نوسانات لحظه‌ای بازار تعیین می‌شود.",
  },
  {
    q: "کارشناسی فیزیکی و پرداخت وجه چگونه انجام می‌شود؟",
    a: "پس از بررسی تصاویر و توافق اولیه، می‌توانید با وقت قبلی به گالری مراجعه کنید یا از طریق هماهنگی تیم مهرآوا قطعه را تحویل دهید. پس از سنجش نهایی و تأیید مبلغ توسط شما، تسویه انجام می‌گردد.",
  },
];

export function TrustAndFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-14">
      {/* Trust Pillars */}
      <section className="py-12 bg-brand-primary-dark border-y border-alukas-border">
        <div className="pls-container">
          <div className="text-center max-w-xl mx-auto mb-9">
            <span className="text-xs text-alukas-muted block mb-1">
              چرا فروش طلا به گالری مهرآوا؟
            </span>
            <h2 className="text-2xl font-heading-bold text-brand-secondary">
              اصول ارزیابی و خرید در مهرآوا
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRUST_PILLARS.map((item) => (
              <div
                key={item.title}
                className="bg-brand-primary border border-alukas-border p-5 space-y-2.5"
              >
                <div className="w-10 h-10 rounded-full bg-brand-primary-dark border border-brand-secondary/40 flex items-center justify-center text-brand-secondary">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-heading-bold text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-alukas-muted leading-6">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="pb-6">
        <div className="pls-container max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="text-xs text-alukas-muted block mb-1">
              پاسخ به پرسش‌های شما
            </span>
            <h2 className="text-2xl font-heading-bold text-brand-secondary">
              سوالات متداول فروش طلای دست دوم
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={idx}
                  className="border border-alukas-border bg-brand-primary-dark"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-right text-xs sm:text-sm font-bold text-white hover:text-brand-secondary transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-brand-secondary transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs text-brand-text leading-7 border-t border-alukas-border/60 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
