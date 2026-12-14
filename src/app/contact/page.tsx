"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="pb-16 bg-brand-primary text-brand-text">
      <div className="bg-brand-primary-dark border-b border-alukas-border py-10 mb-10">
        <div className="pls-container">
          <h1 className="text-2xl sm:text-3xl font-heading-bold text-brand-secondary mb-2">
            تماس با گالری مهرآوا
          </h1>
          <p className="text-xs sm:text-sm text-brand-text">
            برای مشاوره خرید، استعلام وزن دقیق یا پیگیری سفارش‌ها با ما در ارتباط باشید.
          </p>
        </div>
      </div>

      <div className="pls-container grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="border border-alukas-border bg-brand-primary-dark p-5 flex items-start gap-3">
            <MapPin className="w-5 h-5 text-brand-secondary shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-heading-bold text-white mb-1">آدرس گالری</h2>
              <p className="text-xs text-alukas-muted">
                تهران — گالری تخصصی طلا و جواهر مهرآوا
              </p>
            </div>
          </div>
          <div className="border border-alukas-border bg-brand-primary-dark p-5 flex items-start gap-3">
            <Phone className="w-5 h-5 text-brand-secondary shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-heading-bold text-white mb-1">تلفن پشتیبانی</h2>
              <p className="text-xs text-alukas-muted" dir="ltr">
                ۰۲۱ - ۲۲۰۰ ۰۰۰۰
              </p>
            </div>
          </div>
          <div className="border border-alukas-border bg-brand-primary-dark p-5 flex items-start gap-3">
            <Mail className="w-5 h-5 text-brand-secondary shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-heading-bold text-white mb-1">ایمیل</h2>
              <p className="text-xs text-alukas-muted">info@mehrava-gold.ir</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {sent ? (
            <div className="border border-brand-secondary/40 bg-brand-primary-dark p-8 text-center">
              <CheckCircle2 className="w-10 h-10 text-brand-secondary mx-auto mb-3" />
              <p className="text-sm font-heading-bold text-white mb-2">
                پیام شما ثبت شد (دموی فرانت‌اند)
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-2 px-5 py-2 bg-brand-secondary text-brand-primary text-xs font-bold"
              >
                ارسال پیام جدید
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="border border-alukas-border bg-brand-primary-dark p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="نام شما *"
                  className="border border-alukas-border bg-brand-primary px-3 py-2.5 text-xs text-white placeholder:text-alukas-muted outline-none focus:border-brand-secondary"
                />
                <input
                  type="tel"
                  required
                  placeholder="شماره تماس *"
                  className="border border-alukas-border bg-brand-primary px-3 py-2.5 text-xs text-white placeholder:text-alukas-muted outline-none focus:border-brand-secondary"
                />
              </div>
              <input
                type="text"
                placeholder="موضوع پیام"
                className="w-full border border-alukas-border bg-brand-primary px-3 py-2.5 text-xs text-white placeholder:text-alukas-muted outline-none focus:border-brand-secondary"
              />
              <textarea
                rows={4}
                required
                placeholder="متن پیام شما *"
                className="w-full border border-alukas-border bg-brand-primary px-3 py-2.5 text-xs text-white placeholder:text-alukas-muted outline-none focus:border-brand-secondary"
              />
              <button
                type="submit"
                className="px-7 py-3 bg-brand-secondary text-brand-primary text-xs font-bold hover:bg-brand-secondary-light transition-colors"
              >
                ارسال پیام
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
