"use client";

import React from "react";
import { Check } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";

interface StepIndicatorProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
  maxCompletedStep: number;
}

const STEPS = [
  { num: 1, title: "مشخصات طلا" },
  { num: 2, title: "تصاویر قطعه" },
  { num: 3, title: "اطلاعات تماس" },
  { num: 4, title: "بازبینی و ثبت" },
];

export function StepIndicator({
  currentStep,
  onStepClick,
  maxCompletedStep,
}: StepIndicatorProps) {
  return (
    <nav aria-label="مراحل ثبت درخواست" className="mb-8">
      <ol className="grid grid-cols-4 gap-2 sm:gap-4">
        {STEPS.map((step) => {
          const isActive = step.num === currentStep;
          const isDone = step.num < currentStep;
          const canJump = onStepClick && step.num <= maxCompletedStep;

          return (
            <li key={step.num} className="relative">
              <button
                type="button"
                disabled={!canJump}
                onClick={() => canJump && onStepClick(step.num)}
                className={`w-full flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 p-2.5 sm:p-3 border transition-colors text-center sm:text-right ${
                  isActive
                    ? "bg-brand-secondary text-brand-primary border-brand-secondary font-bold"
                    : isDone
                    ? "bg-brand-primary-dark text-brand-secondary border-brand-secondary/50 hover:border-brand-secondary"
                    : "bg-brand-primary-dark/60 text-alukas-muted border-alukas-border cursor-default"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 ${
                    isActive
                      ? "bg-brand-primary text-brand-secondary"
                      : isDone
                      ? "bg-brand-secondary text-brand-primary"
                      : "bg-brand-primary border border-alukas-border text-alukas-muted"
                  }`}
                >
                  {isDone ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    toPersianDigits(step.num)
                  )}
                </span>
                <span className="text-[11px] sm:text-xs truncate">
                  {step.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
