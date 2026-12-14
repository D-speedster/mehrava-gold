"use client";

import React, { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Camera,
  ImagePlus,
  Info,
  Trash2,
} from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import type { UploadedPhoto } from "./types";

interface StepPhotoUploadProps {
  photos: UploadedPhoto[];
  onAddPhotos: (newPhotos: UploadedPhoto[]) => void;
  onRemovePhoto: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
  stepError?: string;
}

const MAX_FILES = 5;
const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_MIME = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const ALLOWED_EXT = /\.(jpe?g|png|webp)$/i;

const RECOMMENDED_SHOTS = [
  { num: "۱", title: "نمای کامل قطعه", hint: "تمام زیورآلات در نور مناسب و بدون تارشدگی" },
  { num: "۲", title: "نمای نزدیک جزئیات", hint: "وضعیت ظاهری، قفل، خط‌وخش یا آسیب احتمالی" },
  { num: "۳", title: "پشت کار و اتصالات", hint: "نمای پشت قطعه برای بررسی ساختار و وزن تقریبی" },
  { num: "۴", title: "مهر عیار یا ۷۵۰", hint: "در صورت وجود، عکس واضح از کد عیار حک‌شده" },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${toPersianDigits(Math.round(bytes / 1024))} کیلوبایت`;
  }
  return `${toPersianDigits((bytes / (1024 * 1024)).toFixed(1))} مگابایت`;
}

export function StepPhotoUpload({
  photos,
  onAddPhotos,
  onRemovePhoto,
  onBack,
  onNext,
  stepError,
}: StepPhotoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [validationMessages, setValidationMessages] = useState<string[]>([]);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const messages: string[] = [];
    const accepted: UploadedPhoto[] = [];
    const remainingSlots = MAX_FILES - photos.length;

    if (remainingSlots <= 0) {
      setValidationMessages([
        `حداکثر ${toPersianDigits(MAX_FILES)} تصویر مجاز است. برای افزودن تصویر جدید، ابتدا یکی از تصاویر قبلی را حذف کنید.`,
      ]);
      return;
    }

    Array.from(fileList).forEach((file) => {
      if (accepted.length >= remainingSlots) {
        messages.push(
          `فقط ${toPersianDigits(MAX_FILES)} تصویر قابل انتخاب است؛ فایل «${file.name}» اضافه نشد.`
        );
        return;
      }

      const validType =
        ALLOWED_MIME.has(file.type.toLowerCase()) || ALLOWED_EXT.test(file.name);
      if (!validType) {
        messages.push(
          `فرمت فایل «${file.name}» مجاز نیست. فرمت‌های مجاز: JPG، JPEG، PNG و WEBP.`
        );
        return;
      }

      if (file.size > MAX_SIZE_BYTES) {
        messages.push(
          `حجم فایل «${file.name}» بیش از ۸ مگابایت است و اضافه نشد.`
        );
        return;
      }

      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        name: file.name,
        sizeBytes: file.size,
      });
    });

    setValidationMessages(messages);
    if (accepted.length > 0) {
      onAddPhotos(accepted);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-heading-bold text-brand-secondary mb-1">
          ۲. تصاویر قطعه طلا
        </h2>
        <p className="text-xs text-[#A8BCC0]">
          تصاویر واضح از زوایای مختلف به کارشناسان مهرآوا کمک می‌کند ارزیابی اولیه
          دقیق‌تری انجام دهند.
        </p>
      </div>

      {/* Recommended Shots Guide */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {RECOMMENDED_SHOTS.map((shot) => (
          <div
            key={shot.num}
            className="border border-[#28515A] bg-[#082C35] p-3 text-right"
          >
            <div className="text-[11px] font-bold text-brand-secondary mb-1">
              {shot.num}. {shot.title}
            </div>
            <p className="text-[11px] text-[#A8BCC0] leading-5">{shot.hint}</p>
          </div>
        ))}
      </div>

      {/* Upload / Camera Controls */}
      <div className="border-2 border-dashed border-brand-secondary/45 bg-[#082C35] p-5 sm:p-6 text-center space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={photos.length >= MAX_FILES}
            className="w-full sm:w-auto px-5 py-3 bg-brand-secondary text-[#062B35] text-xs font-bold hover:bg-brand-secondary-light disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
          >
            <ImagePlus className="w-4 h-4" />
            <span>انتخاب تصویر از گالری / دستگاه</span>
          </button>

          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            disabled={photos.length >= MAX_FILES}
            className="w-full sm:w-auto px-5 py-3 border border-brand-secondary/60 text-[#E7EEEE] bg-[#0B3540] text-xs font-bold hover:border-brand-secondary hover:text-brand-secondary disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
          >
            <Camera className="w-4 h-4 text-brand-secondary" />
            <span>گرفتن عکس با دوربین موبایل</span>
          </button>
        </div>

        <p className="text-[11px] text-[#A8BCC0]">
          فرمت‌های مجاز: JPG، JPEG، PNG، WEBP · حداکثر {toPersianDigits(MAX_FILES)}{" "}
          تصویر · حداکثر ۸ مگابایت برای هر تصویر (انتخاب‌شده:{" "}
          <strong className="text-brand-secondary">{toPersianDigits(photos.length)}</strong> از{" "}
          {toPersianDigits(MAX_FILES)})
        </p>

        {/* Hidden Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* Validation Messages */}
      {(validationMessages.length > 0 || stepError) && (
        <div className="p-3.5 bg-red-950/60 border border-red-400/50 text-xs text-red-200 space-y-1">
          {stepError && (
            <div className="flex items-center gap-1.5 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{stepError}</span>
            </div>
          )}
          {validationMessages.map((msg, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{msg}</span>
            </div>
          ))}
        </div>
      )}

      {/* Previews */}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              className="border border-[#28515A] bg-[#082C35] p-1.5 relative group"
            >
              <div className="aspect-square bg-[#062B35] overflow-hidden mb-1.5">
                <img
                  src={photo.previewUrl}
                  alt={`تصویر ${toPersianDigits(idx + 1)}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-[10px] text-[#E7EEEE] truncate px-0.5">
                {photo.name}
              </div>
              <div className="text-[10px] text-[#A8BCC0] px-0.5">
                {formatFileSize(photo.sizeBytes)}
              </div>
              <button
                type="button"
                onClick={() => onRemovePhoto(photo.id)}
                aria-label={`حذف تصویر ${photo.name}`}
                className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-red-600 text-white shadow flex items-center justify-center hover:bg-red-700 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Disclaimer */}
      <div className="p-3.5 bg-[#082C35] border border-[#28515A] text-[11px] text-[#A8BCC0] flex items-start gap-2 leading-5">
        <Info className="w-4 h-4 text-brand-secondary shrink-0 mt-0.5" />
        <span>
          تصاویر واضح به ارزیابی اولیه کمک می‌کنند، اما به تنهایی برای احراز اصالت،
          وزن خالص یا عیار دقیق طلا کافی نیستند و عیار و وزن نهایی در کارشناسی
          فیزیکی مشخص می‌شود. در این پیش‌نمایش فرانت‌اند، تصاویر فقط در مرورگر شما
          آماده‌سازی می‌شوند و به سرور ارسال نمی‌گردند.
        </span>
      </div>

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
          onClick={onNext}
          className="px-7 py-3 bg-brand-secondary text-[#062B35] text-xs sm:text-sm font-bold hover:bg-brand-secondary-light transition-colors inline-flex items-center gap-2"
        >
          <span>مرحله بعد: اطلاعات تماس</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
