"use client";

import React from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Edit3 } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import {
  CONDITION_LABELS,
  DELIVERY_LABELS,
  JEWELRY_TYPE_LABELS,
  PURITY_LABELS,
  STONE_LABELS,
  type UsedGoldFormData,
} from "./types";

interface StepReviewSubmitProps {
  data: UsedGoldFormData;
  onChange: (patch: Partial<UsedGoldFormData>) => void;
  onEditStep: (step: number) => void;
  onBack: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  consentError?: string;
  /** Error from the server after submitting. */
  submitError?: string;
}

export function StepReviewSubmit({
  data,
  onChange,
  onEditStep,
  onBack,
  onSubmit,
  isSubmitting,
  consentError,
  submitError,
}: StepReviewSubmitProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-heading-bold text-brand-secondary mb-1">
          ۴. بازبینی نهایی و ثبت درخواست
        </h2>
        <p className="text-xs text-[#A8BCC0]">
          لطفاً اطلاعات زیر را بررسی کنید. در صورت نیاز می‌توانید هر بخش را ویرایش
          نمایید.
        </p>
      </div>

      {/* Section 1: Jewelry Summary */}
      <div className="border border-[#28515A] bg-[#082C35] p-4 space-y-2.5">
        <div className="flex items-center justify-between border-b border-[#28515A] pb-2">
          <h3 className="text-xs font-bold text-brand-secondary">مشخصات قطعه طلا</h3>
          <button
            type="button"
            onClick={() => onEditStep(1)}
            className="text-[11px] text-brand-secondary hover:text-white inline-flex items-center gap-1 font-medium"
          >
            <Edit3 className="w-3 h-3" />
            <span>ویرایش</span>
          </button>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <div className="flex justify-between sm:block">
            <dt className="text-[#A8BCC0]">نوع زیورآلات:</dt>
            <dd className="font-medium text-[#E7EEEE]">
              {data.jewelryType ? JEWELRY_TYPE_LABELS[data.jewelryType] : "—"}
            </dd>
          </div>
          <div className="flex justify-between sm:block">
            <dt className="text-[#A8BCC0]">عیار:</dt>
            <dd className="font-medium text-[#E7EEEE]">
              {data.purity ? PURITY_LABELS[data.purity] : "—"}
            </dd>
          </div>
          <div className="flex justify-between sm:block">
            <dt className="text-[#A8BCC0]">وزن تقریبی:</dt>
            <dd className="font-medium text-[#E7EEEE]">
              {data.approximateWeight.trim()
                ? `${toPersianDigits(data.approximateWeight.trim())} گرم`
                : "نامشخص / ثبت نشده"}
            </dd>
          </div>
          <div className="flex justify-between sm:block">
            <dt className="text-[#A8BCC0]">وضعیت ظاهری:</dt>
            <dd className="font-medium text-[#E7EEEE]">
              {data.condition ? CONDITION_LABELS[data.condition] : "—"}
            </dd>
          </div>
          <div className="flex justify-between sm:block sm:col-span-2">
            <dt className="text-[#A8BCC0]">سنگ یا نگین:</dt>
            <dd className="font-medium text-[#E7EEEE]">
              {data.hasStones ? STONE_LABELS[data.hasStones] : "—"}
            </dd>
          </div>
          {data.description.trim() && (
            <div className="sm:col-span-2">
              <dt className="text-[#A8BCC0]">توضیحات:</dt>
              <dd className="text-[#E7EEEE] mt-0.5">{data.description}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Section 2: Photos Summary */}
      <div className="border border-[#28515A] bg-[#082C35] p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-[#28515A] pb-2">
          <h3 className="text-xs font-bold text-brand-secondary">
            تصاویر انتخاب‌شده ({toPersianDigits(data.photos.length)})
          </h3>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="text-[11px] text-brand-secondary hover:text-white inline-flex items-center gap-1 font-medium"
          >
            <Edit3 className="w-3 h-3" />
            <span>ویرایش</span>
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
          {data.photos.map((p, idx) => (
            <div key={p.id} className="aspect-square bg-[#062B35] border border-[#28515A] overflow-hidden">
              <img
                src={p.previewUrl}
                alt={`تصویر ${toPersianDigits(idx + 1)}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Customer Info Summary */}
      <div className="border border-[#28515A] bg-[#082C35] p-4 space-y-2.5">
        <div className="flex items-center justify-between border-b border-[#28515A] pb-2">
          <h3 className="text-xs font-bold text-brand-secondary">اطلاعات تماس و تحویل</h3>
          <button
            type="button"
            onClick={() => onEditStep(3)}
            className="text-[11px] text-brand-secondary hover:text-white inline-flex items-center gap-1 font-medium"
          >
            <Edit3 className="w-3 h-3" />
            <span>ویرایش</span>
          </button>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <div>
            <dt className="text-[#A8BCC0]">نام و نام خانوادگی:</dt>
            <dd className="font-medium text-[#E7EEEE]">{data.fullName}</dd>
          </div>
          <div>
            <dt className="text-[#A8BCC0]">شماره موبایل:</dt>
            <dd className="font-medium text-[#E7EEEE]" dir="ltr">
              {data.mobile}
            </dd>
          </div>
          <div>
            <dt className="text-[#A8BCC0]">شهر:</dt>
            <dd className="font-medium text-[#E7EEEE]">{data.city}</dd>
          </div>
          <div>
            <dt className="text-[#A8BCC0]">روش تحویل:</dt>
            <dd className="font-medium text-[#E7EEEE]">
              {data.deliveryMethod ? DELIVERY_LABELS[data.deliveryMethod] : "—"}
            </dd>
          </div>
          {data.customerNotes.trim() && (
            <div className="sm:col-span-2">
              <dt className="text-[#A8BCC0]">یادداشت:</dt>
              <dd className="text-[#E7EEEE] mt-0.5">{data.customerNotes}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Consent Checkbox */}
      <div className="p-4 bg-[#082C35] border border-brand-secondary/35 space-y-2">
        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#E7EEEE] leading-6">
          <input
            type="checkbox"
            checked={data.consentAccepted}
            onChange={(e) => onChange({ consentAccepted: e.target.checked })}
            className="mt-1 accent-[#C8A66A] w-4 h-4 shrink-0"
          />
          <span>
            تأیید می‌کنم که ارزیابی اولیه بر اساس اطلاعات و تصاویر ارسالی انجام می‌شود
            و <strong className="text-brand-secondary">پیشنهاد قطعی خرید محسوب نمی‌گردد</strong>؛
            قیمت نهایی تنها پس از کارشناسی فیزیکی، سنجش عیار و وزن دقیق در گالری مهرآوا
            مشخص می‌شود و هیچ الزامی به پذیرش پیشنهاد نهایی ندارم.
          </span>
        </label>
        {consentError && (
          <p className="text-xs text-red-300 flex items-center gap-1 pr-6">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{consentError}</span>
          </p>
        )}
      </div>

      {submitError && (
        <p role="alert" className="rounded-md border border-red-400/40 bg-red-500/10 p-3 text-xs leading-6 text-red-200">
          {submitError}
        </p>
      )}

      {/* Navigation */}
      <div className="pt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 border border-[#28515A] bg-[#082C35] text-[#E7EEEE] text-xs font-medium hover:border-brand-secondary transition-colors inline-flex items-center gap-1.5"
        >
          <ArrowRight className="w-4 h-4" />
          <span>مرحله قبل</span>
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={onSubmit}
          className="px-8 py-3 bg-brand-secondary text-[#062B35] text-xs sm:text-sm font-bold hover:bg-brand-secondary-light disabled:opacity-60 transition-colors inline-flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{isSubmitting ? "در حال ثبت..." : "تأیید و ثبت درخواست"}</span>
        </button>
      </div>
    </div>
  );
}
