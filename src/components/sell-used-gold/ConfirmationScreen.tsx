"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Info, PhoneCall, RotateCcw } from "lucide-react";
import {
  DELIVERY_LABELS,
  JEWELRY_TYPE_LABELS,
  type UsedGoldFormData,
  type UsedGoldSubmissionResult,
} from "./types";

interface ConfirmationScreenProps {
  result: UsedGoldSubmissionResult;
  data: UsedGoldFormData;
  onReset: () => void;
}

export function ConfirmationScreen({
  result,
  data,
  onReset,
}: ConfirmationScreenProps) {
  return (
    <div className="space-y-6 text-center py-4">
      <div className="w-16 h-16 rounded-full bg-[#082C35] border border-brand-secondary/50 text-brand-secondary flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-9 h-9" />
      </div>

      <div>
        <span className="inline-block px-3 py-1 bg-[#082C35] border border-brand-secondary/40 text-brand-secondary text-[11px] font-bold mb-3">
          پیش‌نمایش فرانت‌اند (دموی بدون سرور)
        </span>
        <h2 className="text-xl sm:text-2xl font-heading-bold text-brand-secondary mb-2">
          درخواست شما آماده بررسی است
        </h2>
        <p className="text-xs sm:text-sm text-[#E7EEEE] max-w-lg mx-auto leading-7">
          تیم کارشناسی گالری مهرآوا پس از اتصال به سامانه، مشخصات و تصاویر ارسالی
          شما را بررسی کرده و برای اعلام ارزیابی اولیه و هماهنگی مراحل بعدی با شما
          تماس می‌گیرد.
        </p>
      </div>

      {/* Reference Card */}
      <div className="max-w-md mx-auto border border-[#28515A] bg-[#082C35] p-4 text-xs space-y-2 text-right">
        <div className="flex justify-between">
          <span className="text-[#A8BCC0]">شناسه پیش‌نمایش:</span>
          <span className="font-mono font-bold text-brand-secondary">
            {result.referenceLabel}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#A8BCC0]">نوع قطعه:</span>
          <span className="font-medium text-[#E7EEEE]">
            {data.jewelryType ? JEWELRY_TYPE_LABELS[data.jewelryType] : "—"}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#A8BCC0]">روش تحویل:</span>
          <span className="font-medium text-[#E7EEEE]">
            {data.deliveryMethod ? DELIVERY_LABELS[data.deliveryMethod] : "—"}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#A8BCC0]">زمان ثبت نمایشی:</span>
          <span className="font-medium text-[#E7EEEE]">{result.submittedAt}</span>
        </div>
      </div>

      {/* Next Steps */}
      <div className="max-w-lg mx-auto border border-[#28515A] bg-[#082C35] p-4 text-right space-y-2">
        <h3 className="text-xs font-bold text-brand-secondary">مراحل بعدی پس از ثبت واقعی:</h3>
        <ol className="list-decimal pr-5 text-xs text-[#E7EEEE] space-y-1.5 leading-6">
          <li>بررسی تصاویر و مشخصات توسط کارشناسان مهرآوا</li>
          <li>تماس با شما جهت اعلام محدوده ارزیابی اولیه و هماهنگی زمان</li>
          <li>سنجش عیار و وزن دقیق به صورت حضوری یا تحویل هماهنگ‌شده</li>
          <li>اعلام قیمت نهایی و تسویه پس از تأیید شما</li>
        </ol>
      </div>

      {/* Honest Frontend-only Notice */}
      <div className="max-w-lg mx-auto p-3.5 bg-[#082C35] border border-brand-secondary/35 text-[11px] text-[#A8BCC0] flex items-start gap-2 text-right leading-5">
        <Info className="w-4 h-4 text-brand-secondary shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#E7EEEE]">توجه مهم:</strong> این پروژه در فاز مهاجرت فرانت‌اند قرار دارد و به
          پایگاه‌داده یا سرور ارسال درخواست متصل نیست؛ بنابراین اطلاعات و تصاویر شما
          به سرورهای مهرآوا ارسال نشده و کد پیگیری واقعی صادر نگردیده است.
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onReset}
          className="px-6 py-2.5 bg-brand-secondary text-[#062B35] text-xs font-bold hover:bg-brand-secondary-light transition-colors inline-flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>ثبت درخواست جدید</span>
        </button>
        <Link
          href="/contact"
          className="px-6 py-2.5 border border-[#28515A] bg-[#082C35] text-[#E7EEEE] text-xs font-bold hover:border-brand-secondary hover:text-brand-secondary transition-colors inline-flex items-center gap-1.5"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>تماس مستقیم با کارشناسان</span>
        </Link>
      </div>
    </div>
  );
}
