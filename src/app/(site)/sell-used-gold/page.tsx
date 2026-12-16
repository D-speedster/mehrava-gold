"use client";

import React, { useEffect, useRef, useState } from "react";
import { Coins, Sparkles } from "lucide-react";
import { formatTomanFa } from "@/lib/persian";
import { useStore } from "@/context/StoreContext";
import { submitUsedGoldRequest } from "@/app/(site)/actions";
import { compressImage } from "@/lib/compress-image";
import { StepIndicator } from "@/components/sell-used-gold/StepIndicator";
import { StepItemInfo } from "@/components/sell-used-gold/StepItemInfo";
import { StepPhotoUpload } from "@/components/sell-used-gold/StepPhotoUpload";
import { StepCustomerInfo } from "@/components/sell-used-gold/StepCustomerInfo";
import { StepReviewSubmit } from "@/components/sell-used-gold/StepReviewSubmit";
import { ConfirmationScreen } from "@/components/sell-used-gold/ConfirmationScreen";
import { TrustAndFaqSection } from "@/components/sell-used-gold/TrustAndFaqSection";
import {
  isValidIranMobile,
  type UploadedPhoto,
  type UsedGoldFormData,
  type UsedGoldSubmissionResult,
} from "@/components/sell-used-gold/types";

const INITIAL_DATA: UsedGoldFormData = {
  jewelryType: "",
  purity: "",
  approximateWeight: "",
  condition: "",
  hasStones: "",
  description: "",
  photos: [],
  fullName: "",
  mobile: "",
  city: "",
  deliveryMethod: "",
  customerNotes: "",
  consentAccepted: false,
};

export default function SellUsedGoldPage() {
  const { goldRate } = useStore();
  const [step, setStep] = useState(1);
  const [maxCompletedStep, setMaxCompletedStep] = useState(1);
  const [data, setData] = useState<UsedGoldFormData>(INITIAL_DATA);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] =
    useState<UsedGoldSubmissionResult | null>(null);

  const wizardRef = useRef<HTMLDivElement>(null);
  const photosRef = useRef<UploadedPhoto[]>([]);
  photosRef.current = data.photos;

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, []);

  const liveRate = goldRate?.available && goldRate.rate ? goldRate.rate : null;

  const scrollToWizard = () => {
    wizardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const updateData = (patch: Partial<UsedGoldFormData>) => {
    setData((prev) => ({ ...prev, ...patch }));
    setErrors({});
  };

  const handleAddPhotos = (newPhotos: UploadedPhoto[]) => {
    setData((prev) => ({ ...prev, photos: [...prev.photos, ...newPhotos] }));
    setErrors({});
  };

  const handleRemovePhoto = (id: string) => {
    setData((prev) => {
      const target = prev.photos.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return { ...prev, photos: prev.photos.filter((p) => p.id !== id) };
    });
  };

  const validateStep1 = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!data.jewelryType) nextErrors.jewelryType = "لطفاً نوع زیورآلات را انتخاب کنید.";
    if (!data.purity) nextErrors.purity = "لطفاً وضعیت عیار طلا را انتخاب کنید.";
    if (!data.condition) nextErrors.condition = "لطفاً وضعیت ظاهری قطعه را مشخص کنید.";
    if (!data.hasStones) nextErrors.hasStones = "لطفاً وضعیت سنگ یا نگین را مشخص کنید.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    if (data.photos.length === 0) {
      setErrors({ photos: "لطفاً حداقل ۱ تصویر واضح از قطعه طلا انتخاب کنید." });
      return false;
    }
    setErrors({});
    return true;
  };

  const validateStep3 = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!data.fullName.trim() || data.fullName.trim().length < 2) {
      nextErrors.fullName = "لطفاً نام و نام خانوادگی معتبر وارد کنید.";
    }
    if (!isValidIranMobile(data.mobile)) {
      nextErrors.mobile = "شماره موبایل باید ۱۱ رقمی و با ۰۹ شروع شود (مثلاً 09123456789).";
    }
    if (!data.city.trim()) {
      nextErrors.city = "لطفاً نام شهر خود را وارد کنید.";
    }
    if (!data.deliveryMethod) {
      nextErrors.deliveryMethod = "لطفاً روش ترجیحی تحویل را انتخاب کنید.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goToStep = (targetStep: number) => {
    setStep(targetStep);
    setMaxCompletedStep((prev) => Math.max(prev, targetStep));
    setErrors({});
    scrollToWizard();
  };

  const handleSubmit = async () => {
    if (!data.consentAccepted) {
      setErrors({
        consent: "برای ادامه، تأیید شرایط ارزیابی اولیه الزامی است.",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      const fields: (keyof UsedGoldFormData)[] = [
        "fullName", "mobile", "city", "jewelryType", "purity", "condition",
        "hasStones", "deliveryMethod", "approximateWeight", "description", "customerNotes",
      ];
      for (const key of fields) fd.set(key === "approximateWeight" ? "approxWeight" : key, String(data[key] ?? ""));
      for (const photo of await Promise.all(data.photos.map((p) => compressImage(p.file)))) fd.append("photos", photo);

      const res = await submitUsedGoldRequest(fd);
      if (!res.ok) {
        const f = res.fields ?? {};
        // Send the customer back to the step that holds the first problem.
        const stepOf = (k: string) => (k === "photos" ? 2 : ["fullName", "mobile", "city", "deliveryMethod", "customerNotes"].includes(k) ? 3 : 1);
        const first = Object.keys(f)[0];
        if (first) {
          goToStep(stepOf(first));
          setErrors({ ...f, ...(f.approxWeight ? { approximateWeight: f.approxWeight } : {}) });
        } else {
          setErrors({ submit: res.error });
        }
        return;
      }
      setSubmissionResult({
        referenceLabel: res.reference,
        submittedAt: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }),
      });
      scrollToWizard();
    } catch {
      setErrors({ submit: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره امتحان کنید." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    data.photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setData(INITIAL_DATA);
    setSubmissionResult(null);
    setStep(1);
    setMaxCompletedStep(1);
    setErrors({});
  };

  return (
    <div className="mgb-page bg-brand-primary text-brand-text pb-12">
      {/* Hero */}
      <section className="bg-brand-primary-dark border-b border-alukas-border py-12 lg:py-16">
        <div className="pls-container text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-brand-secondary/15 border border-brand-secondary/40 text-brand-secondary text-xs font-medium mb-4">
            <Coins className="w-4 h-4" />
            <span>خرید مستقیم طلای دست دوم در گالری مهرآوا</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-heading-bold text-brand-secondary mb-4 leading-snug">
            فروش آسان و شفاف طلای دست دوم به مهرآوا
          </h1>
          <p className="text-sm sm:text-base text-brand-text leading-7 mb-6">
            مشخصات و تصاویر زیورآلات خود را در چند گام ساده ثبت کنید تا کارشناسان
            مهرآوا ارزیابی اولیه را انجام دهند؛ بدون واسطه و بدون تعهد به پذیرش
            پیشنهاد.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={scrollToWizard}
              className="px-7 py-3 bg-brand-secondary text-brand-primary text-xs sm:text-sm font-bold hover:bg-brand-secondary-light transition-colors"
            >
              شروع ثبت درخواست فروش
            </button>

            {liveRate !== null && (
              <div className="px-4 py-2.5 bg-brand-primary border border-brand-secondary/35 text-xs flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-brand-secondary" />
                <span>نرخ روز طلای ۱۸ عیار:</span>
                <strong className="text-brand-secondary">{formatTomanFa(liveRate)}</strong>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Multi-Step Wizard */}
      <section id="mgb-wizard" ref={wizardRef} className="py-10 lg:py-14">
        <div className="pls-container max-w-3xl mx-auto">
          {!submissionResult && (
            <StepIndicator
              currentStep={step}
              maxCompletedStep={maxCompletedStep}
              onStepClick={(s) => goToStep(s)}
            />
          )}

          {/* Form Panel Container matching MehrAva Dark Teal & Gold Design System */}
          <div className="bg-[#0B3540] text-[#E7EEEE] border border-[#28515A] shadow-2xl p-5 sm:p-8">
            {submissionResult ? (
              <ConfirmationScreen
                result={submissionResult}
                data={data}
                onReset={handleReset}
              />
            ) : step === 1 ? (
              <StepItemInfo
                data={data}
                onChange={updateData}
                errors={errors}
                goldRate={goldRate}
                onNext={() => {
                  if (validateStep1()) goToStep(2);
                }}
              />
            ) : step === 2 ? (
              <StepPhotoUpload
                photos={data.photos}
                onAddPhotos={handleAddPhotos}
                onRemovePhoto={handleRemovePhoto}
                stepError={errors.photos}
                onBack={() => goToStep(1)}
                onNext={() => {
                  if (validateStep2()) goToStep(3);
                }}
              />
            ) : step === 3 ? (
              <StepCustomerInfo
                data={data}
                onChange={updateData}
                errors={errors}
                onBack={() => goToStep(2)}
                onNext={() => {
                  if (validateStep3()) goToStep(4);
                }}
              />
            ) : (
              <StepReviewSubmit
                data={data}
                onChange={updateData}
                onEditStep={(s) => goToStep(s)}
                onBack={() => goToStep(3)}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                consentError={errors.consent}
                submitError={errors.submit}
              />
            )}
          </div>
        </div>
      </section>

      {/* Trust Pillars & FAQ */}
      <TrustAndFaqSection />
    </div>
  );
}
