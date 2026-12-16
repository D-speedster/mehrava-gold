"use client";

import React, { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitContactMessage, type SubmitResult } from "@/app/(site)/actions";
import { HoneypotField, SiteField, siteInput } from "@/components/SiteField";

export function ContactForm() {
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [pending, startTransition] = useTransition();
  const fields = result && !result.ok ? result.fields ?? {} : {};

  if (result?.ok) {
    return (
      <div className="rounded-md border border-brand-secondary/40 bg-brand-primary-dark p-8 text-center">
        <CheckCircle2 className="w-10 h-10 text-brand-secondary mx-auto mb-3" />
        <p className="text-sm font-heading-bold text-white mb-1">پیام شما ثبت شد</p>
        <p className="text-xs text-alukas-muted leading-6">
          همکاران ما به‌زودی با شما تماس می‌گیرند. {result.reference && <>شماره پیگیری: <span dir="ltr" className="inline-block text-brand-secondary">{result.reference}</span></>}
        </p>
        <button type="button" onClick={() => setResult(null)} className="btn-ghost mt-5 h-10 px-5 text-xs">
          ارسال پیام جدید
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(async () => setResult(await submitContactMessage(fd)));
      }}
      className="relative rounded-md border border-alukas-border bg-brand-primary-dark p-5 sm:p-6 space-y-4"
    >
      <HoneypotField />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SiteField label="نام و نام خانوادگی *" error={fields.fullName}>
          <input name="fullName" autoComplete="name" required aria-invalid={!!fields.fullName} className={siteInput} />
        </SiteField>
        <SiteField label="شماره موبایل *" error={fields.mobile}>
          <input name="mobile" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required aria-invalid={!!fields.mobile} className={`${siteInput} text-right`} placeholder="09xxxxxxxxx" />
        </SiteField>
      </div>
      <SiteField label="موضوع" error={fields.subject}>
        <input name="subject" className={siteInput} />
      </SiteField>
      <SiteField label="متن پیام *" error={fields.message}>
        <textarea name="message" rows={4} required aria-invalid={!!fields.message} className={siteInput} />
      </SiteField>
      {result && !result.ok && <p className="text-xs text-red-300">{result.error}</p>}
      <button type="submit" disabled={pending} className="btn-gold h-11 px-8 text-sm disabled:opacity-60">
        {pending && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{pending ? "در حال ارسال..." : "ارسال پیام"}</span>
      </button>
    </form>
  );
}
