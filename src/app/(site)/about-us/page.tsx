import type { Metadata } from "next";
import Link from "next/link";
import { Award, Gem, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "درباره مهرآوا",
  description: "آشنایی با گالری طلا و جواهر مهرآوا، تضمین اصالت ۱۸ عیار و خدمات گالری.",
};

export default function AboutPage() {
  return (
    <div className="pb-16 bg-brand-primary text-brand-text">
      <div className="bg-brand-primary-dark border-b border-alukas-border text-white py-12">
        <div className="pls-container max-w-3xl text-center">
          <h1 className="text-3xl font-heading-bold text-brand-secondary mb-3">
            درباره گالری طلا و جواهر مهرآوا
          </h1>
          <p className="text-sm text-brand-text leading-7">
            ترکیب هنر طلاسازی اصیل، طراحی مدرن و شفافیت کامل در قیمت‌گذاری طلای ۱۸ عیار
          </p>
        </div>
      </div>

      <div className="pls-container py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-alukas-border bg-brand-primary-dark p-6">
          <Gem className="w-8 h-8 text-brand-secondary mb-3" />
          <h2 className="text-base font-heading-bold text-white mb-2">تنوع بی‌نظیر طراحی</h2>
          <p className="text-xs text-alukas-muted leading-7">
            کلکسیون مهرآوا شامل صدها مدل انگشتر، گردنبند، دستبند، گوشواره، زنجیر و ست‌های
            کامل از طلای ۱۸ عیار است.
          </p>
        </div>
        <div className="border border-alukas-border bg-brand-primary-dark p-6">
          <ShieldCheck className="w-8 h-8 text-brand-secondary mb-3" />
          <h2 className="text-base font-heading-bold text-white mb-2">
            قیمت‌گذاری لحظه‌ای و شفاف
          </h2>
          <p className="text-xs text-alukas-muted leading-7">
            تمامی قیمت‌ها بر اساس نرخ لحظه‌ای طلای ۱۸ عیار و با شفافیت کامل در اجرت و وزن
            محاسبه می‌شوند.
          </p>
        </div>
        <div className="border border-alukas-border bg-brand-primary-dark p-6">
          <Award className="w-8 h-8 text-brand-secondary mb-3" />
          <h2 className="text-base font-heading-bold text-white mb-2">
            فاکتور رسمی و ارسال بیمه‌شده
          </h2>
          <p className="text-xs text-alukas-muted leading-7">
            همراه با هر سفارش، فاکتور رسمی گالری صادر شده و مرسوله با پوشش کامل بیمه به
            سراسر کشور ارسال می‌گردد.
          </p>
        </div>
      </div>

      <div className="pls-container text-center">
        <Link
          href="/shop"
          className="inline-block px-8 py-3 bg-brand-secondary text-brand-primary text-xs font-bold hover:bg-brand-secondary-light transition-colors"
        >
          مشاهده کلکسیون مهرآوا
        </Link>
      </div>
    </div>
  );
}
