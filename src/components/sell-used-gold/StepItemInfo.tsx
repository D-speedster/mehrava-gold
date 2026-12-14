"use client";

import React from "react";
import { AlertCircle, ArrowLeft, Info } from "lucide-react";
import { formatTomanFa, toPersianDigits } from "@/lib/persian";
import type { GoldRatePayload } from "@/types/product";
import {
  CONDITION_LABELS,
  JEWELRY_TYPE_LABELS,
  normalizeDigitsToEnglish,
  PURITY_LABELS,
  STONE_LABELS,
  type GoldPurity,
  type ItemCondition,
  type JewelryType,
  type StoneStatus,
  type UsedGoldFormData,
} from "./types";

interface StepItemInfoProps {
  data: UsedGoldFormData;
  onChange: (patch: Partial<UsedGoldFormData>) => void;
  onNext: () => void;
  errors: Record<string, string>;
  goldRate: GoldRatePayload | null;
}

export function StepItemInfo({
  data,
  onChange,
  onNext,
  errors,
  goldRate,
}: StepItemInfoProps) {
  const liveRate = goldRate?.available && goldRate.rate ? goldRate.rate : null;
  const parsedWeight = parseFloat(
    normalizeDigitsToEnglish(data.approximateWeight)
  );
  const showEstimate =
    liveRate !== null &&
    Number.isFinite(parsedWeight) &&
    parsedWeight > 0 &&
    parsedWeight < 2000;

  const purityMultiplier = data.purity === "24k" ? 24 / 18 : 1;
  const indicativeValue = showEstimate
    ? Math.round(parsedWeight * liveRate! * purityMultiplier)
    : null;

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-lg font-heading-bold text-brand-secondary mb-1">
          ۱. مشخصات قطعه طلا
        </h2>
        <p className="text-xs text-[#A8BCC0]">
          لطفاً اطلاعات اولیه زیورآلات خود را انتخاب کنید. اگر وزن یا عیار دقیق را
          نمی‌دانید، نگران نباشید.
        </p>
      </div>

      {/* Jewelry Type */}
      <div>
        <label className="block text-xs font-bold text-[#E7EEEE] mb-2.5">
          نوع زیورآلات *
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {(Object.keys(JEWELRY_TYPE_LABELS) as JewelryType[]).map((key) => {
            const active = data.jewelryType === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange({ jewelryType: key })}
                className={`p-3 text-xs font-medium border text-center transition-all ${
                  active
                    ? "bg-brand-secondary text-[#062B35] border-brand-secondary font-bold shadow-sm"
                    : "bg-[#082C35] text-[#E7EEEE] border-[#28515A] hover:border-brand-secondary"
                }`}
              >
                {JEWELRY_TYPE_LABELS[key]}
              </button>
            );
          })}
        </div>
        {errors.jewelryType && (
          <p className="mt-1.5 text-xs text-red-300 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errors.jewelryType}</span>
          </p>
        )}
      </div>

      {/* Gold Purity */}
      <div>
        <label className="block text-xs font-bold text-[#E7EEEE] mb-2.5">
          عیار طلا *
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(Object.keys(PURITY_LABELS) as GoldPurity[]).map((key) => {
            const active = data.purity === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange({ purity: key })}
                className={`p-3 text-xs font-medium border text-center transition-all ${
                  active
                    ? "bg-brand-secondary text-[#062B35] border-brand-secondary font-bold shadow-sm"
                    : "bg-[#082C35] text-[#E7EEEE] border-[#28515A] hover:border-brand-secondary"
                }`}
              >
                {PURITY_LABELS[key]}
              </button>
            );
          })}
        </div>
        {errors.purity && (
          <p className="mt-1.5 text-xs text-red-300 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errors.purity}</span>
          </p>
        )}
      </div>

      {/* Approximate Weight (Optional) + Indicative Live Gold Panel */}
      <div>
        <label
          htmlFor="mgb-weight"
          className="block text-xs font-bold text-[#E7EEEE] mb-2"
        >
          وزن تقریبی به گرم (اختیاری)
        </label>
        <input
          id="mgb-weight"
          type="text"
          inputMode="decimal"
          value={data.approximateWeight}
          onChange={(e) => onChange({ approximateWeight: e.target.value })}
          placeholder="مثلاً: ۴.۵ (در صورت نامشخص بودن خالی بگذارید)"
          className="w-full border border-[#28515A] bg-[#082C35] px-3.5 py-2.5 text-xs text-[#E7EEEE] placeholder:text-[#A8BCC0] outline-none focus:border-brand-secondary"
        />

        {liveRate !== null && (
          <div className="mt-3 p-3.5 bg-[#082C35] border border-brand-secondary/35 text-xs space-y-1.5">
            <div className="flex items-center justify-between text-[#E7EEEE]">
              <span className="font-medium flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-brand-secondary" />
                <span>نرخ روز هر گرم طلای ۱۸ عیار:</span>
              </span>
              <strong className="text-brand-secondary">{formatTomanFa(liveRate)}</strong>
            </div>

            {indicativeValue !== null && (
              <div className="pt-2 border-t border-[#28515A] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[#E7EEEE]">
                    برآورد تقریبی ارزش خام ({toPersianDigits(parsedWeight)} گرم):
                  </span>
                  <strong className="text-brand-secondary">
                    حدودی {formatTomanFa(indicativeValue)}
                  </strong>
                </div>
                <p className="text-[11px] text-[#A8BCC0] leading-5">
                  این عدد صرفاً یک برآورد اولیه و غیرقطعی است؛ قیمت نهایی خرید پس از
                  کارشناسی فیزیکی، سنجش عیار، وزن دقیق، کسر سنگ/نگین و وضعیت واقعی قطعه
                  تعیین می‌شود.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Item Condition */}
      <div>
        <label className="block text-xs font-bold text-[#E7EEEE] mb-2.5">
          وضعیت ظاهری قطعه *
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(Object.keys(CONDITION_LABELS) as ItemCondition[]).map((key) => {
            const active = data.condition === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange({ condition: key })}
                className={`p-3 text-xs font-medium border text-center transition-all ${
                  active
                    ? "bg-brand-secondary text-[#062B35] border-brand-secondary font-bold shadow-sm"
                    : "bg-[#082C35] text-[#E7EEEE] border-[#28515A] hover:border-brand-secondary"
                }`}
              >
                {CONDITION_LABELS[key]}
              </button>
            );
          })}
        </div>
        {errors.condition && (
          <p className="mt-1.5 text-xs text-red-300 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errors.condition}</span>
          </p>
        )}
      </div>

      {/* Stones / Gemstones */}
      <div>
        <label className="block text-xs font-bold text-[#E7EEEE] mb-2.5">
          آیا قطعه دارای سنگ یا نگین است؟ *
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {(Object.keys(STONE_LABELS) as StoneStatus[]).map((key) => {
            const active = data.hasStones === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange({ hasStones: key })}
                className={`p-3 text-xs font-medium border text-center transition-all ${
                  active
                    ? "bg-brand-secondary text-[#062B35] border-brand-secondary font-bold shadow-sm"
                    : "bg-[#082C35] text-[#E7EEEE] border-[#28515A] hover:border-brand-secondary"
                }`}
              >
                {STONE_LABELS[key]}
              </button>
            );
          })}
        </div>
        {errors.hasStones && (
          <p className="mt-1.5 text-xs text-red-300 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{errors.hasStones}</span>
          </p>
        )}
      </div>

      {/* Additional Description (Optional) */}
      <div>
        <label
          htmlFor="mgb-desc"
          className="block text-xs font-bold text-[#E7EEEE] mb-2"
        >
          توضیحات تکمیلی (اختیاری)
        </label>
        <textarea
          id="mgb-desc"
          rows={3}
          value={data.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="مثلاً: رنگ طلا (زرد/سفید/رزگلد)، وجود فاکتور خرید یا جزئیات دیگر..."
          className="w-full border border-[#28515A] bg-[#082C35] px-3.5 py-2.5 text-xs text-[#E7EEEE] placeholder:text-[#A8BCC0] outline-none focus:border-brand-secondary"
        />
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="px-7 py-3 bg-brand-secondary text-[#062B35] text-xs sm:text-sm font-bold hover:bg-brand-secondary-light transition-colors inline-flex items-center gap-2"
        >
          <span>مرحله بعد: آپلود تصاویر</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
