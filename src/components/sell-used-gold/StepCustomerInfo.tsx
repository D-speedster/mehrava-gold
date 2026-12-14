"use client";

import React from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Building2, Truck } from "lucide-react";
import {
  DELIVERY_LABELS,
  type DeliveryMethod,
  type UsedGoldFormData,
} from "./types";

interface StepCustomerInfoProps {
  data: UsedGoldFormData;
  onChange: (patch: Partial<UsedGoldFormData>) => void;
  onBack: () => void;
  onNext: () => void;
  errors: Record<string, string>;
}

export function StepCustomerInfo({
  data,
  onChange,
  onBack,
  onNext,
  errors,
}: StepCustomerInfoProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-heading-bold text-brand-secondary mb-1">
          ۳. اطلاعات تماس و نحوه تحویل
        </h2>
        <p className="text-xs text-[#A8BCC0]">
          اطلاعات تماس خود را وارد کنید تا کارشناسان مهرآوا نتیجه ارزیابی اولیه را با
          شما در میان بگذارند. در این مرحله نیازی به کد ملی یا اطلاعات بانکی نیست.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="mgb-fullname"
            className="block text-xs font-bold text-[#E7EEEE] mb-1.5"
          >
            نام و نام خانوادگی *
          </label>
          <input
            id="mgb-fullname"
            type="text"
            value={data.fullName}
            onChange={(e) => onChange({ fullName: e.target.value })}
            placeholder="مثلاً: مریم رضایی"
            className="w-full border border-[#28515A] bg-[#082C35] px-3.5 py-2.5 text-xs text-[#E7EEEE] placeholder:text-[#A8BCC0] outline-none focus:border-brand-secondary"
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-300 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="mgb-mobile"
            className="block text-xs font-bold text-[#E7EEEE] mb-1.5"
          >
            شماره موبایل *
          </label>
          <input
            id="mgb-mobile"
            type="tel"
            dir="ltr"
            value={data.mobile}
            onChange={(e) => onChange({ mobile: e.target.value })}
            placeholder="09123456789"
            className="w-full border border-[#28515A] bg-[#082C35] px-3.5 py-2.5 text-xs text-left text-[#E7EEEE] placeholder:text-[#A8BCC0] outline-none focus:border-brand-secondary"
          />
          {errors.mobile && (
            <p className="mt-1 text-xs text-red-300 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.mobile}</span>
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="mgb-city"
          className="block text-xs font-bold text-[#E7EEEE] mb-1.5"
        >
          شهر *
        </label>
        <input
          id="mgb-city"
          type="text"
          value={data.city}
          onChange={(e) => onChange({ city: e.target.value })}
          placeholder="مثلاً: تهران"
          className="w-full border border-[#28515A] bg-[#082C35] px-3.5 py-2.5 text-xs text-[#E7EEEE] placeholder:text-[#A8BCC0] outline-none focus:border-brand-secondary"
        />
        {errors.city && (
          <p className="mt-1 text-xs text-red-300 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errors.city}</span>
          </p>
        )}
      </div>

      {/* Preferred Delivery Method */}
      <div>
        <label className="block text-xs font-bold text-[#E7EEEE] mb-2.5">
          روش ترجیحی تحویل و کارشناسی حضوری *
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(Object.keys(DELIVERY_LABELS) as DeliveryMethod[]).map((method) => {
            const active = data.deliveryMethod === method;
            const Icon = method === "in_person" ? Building2 : Truck;
            return (
              <button
                key={method}
                type="button"
                onClick={() => onChange({ deliveryMethod: method })}
                className={`p-4 border text-right flex items-start gap-3 transition-all ${
                  active
                    ? "bg-brand-secondary text-[#062B35] border-brand-secondary shadow-sm"
                    : "bg-[#082C35] text-[#E7EEEE] border-[#28515A] hover:border-brand-secondary"
                }`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    active ? "text-[#062B35]" : "text-brand-secondary"
                  }`}
                />
                <div>
                  <div className="text-xs font-bold">{DELIVERY_LABELS[method]}</div>
                  <div
                    className={`text-[11px] mt-1 leading-5 ${
                      active ? "text-[#062B35]/85" : "text-[#A8BCC0]"
                    }`}
                  >
                    {method === "in_person"
                      ? "تعیین وقت ملاقات برای کارشناسی مستقیم در گالری"
                      : "هماهنگی تلفنی جهت نحوه تحویل ایمن و ارزیابی"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        {errors.deliveryMethod && (
          <p className="mt-1.5 text-xs text-red-300 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errors.deliveryMethod}</span>
          </p>
        )}
      </div>

      {/* Optional Notes */}
      <div>
        <label
          htmlFor="mgb-notes"
          className="block text-xs font-bold text-[#E7EEEE] mb-1.5"
        >
          یادداشت یا زمان مناسب تماس (اختیاری)
        </label>
        <textarea
          id="mgb-notes"
          rows={2}
          value={data.customerNotes}
          onChange={(e) => onChange({ customerNotes: e.target.value })}
          placeholder="مثلاً: ترجیحاً ساعات ۱۴ تا ۱۸ تماس بگیرید..."
          className="w-full border border-[#28515A] bg-[#082C35] px-3.5 py-2.5 text-xs text-[#E7EEEE] placeholder:text-[#A8BCC0] outline-none focus:border-brand-secondary"
        />
      </div>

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
          onClick={onNext}
          className="px-7 py-3 bg-brand-secondary text-[#062B35] text-xs sm:text-sm font-bold hover:bg-brand-secondary-light transition-colors inline-flex items-center gap-2"
        >
          <span>مرحله بعد: بازبینی و ثبت</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
