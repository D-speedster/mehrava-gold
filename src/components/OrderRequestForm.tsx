"use client";

import React, { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { submitOrderRequest, type SubmitResult } from "@/app/(site)/actions";
import { HoneypotField, SiteField, siteInput } from "@/components/SiteField";

interface Props {
  items: { id: number; quantity: number }[];
  /** Called with the tracking number once the request is stored. */
  onDone: (reference: string) => void;
}

/** Pre-order: the team calls the customer to confirm weight, final price and payment. */
export function OrderRequestForm({ items, onDone }: Props) {
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [pending, startTransition] = useTransition();
  const fields = result && !result.ok ? result.fields ?? {} : {};

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const value = (k: string) => String(fd.get(k) ?? "");
        startTransition(async () => {
          const res = await submitOrderRequest({
            fullName: value("fullName"),
            mobile: value("mobile"),
            city: value("city"),
            notes: value("notes"),
            website: value("website"),
            items,
          });
          setResult(res);
          if (res.ok) onDone(res.reference);
        });
      }}
      className="relative space-y-3"
    >
      <HoneypotField />
      <SiteField label="نام و نام خانوادگی *" error={fields.fullName}>
        <input name="fullName" autoComplete="name" aria-invalid={!!fields.fullName} className={siteInput} />
      </SiteField>
      <SiteField label="شماره موبایل *" error={fields.mobile}>
        <input name="mobile" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" aria-invalid={!!fields.mobile} className={`${siteInput} text-right`} placeholder="09xxxxxxxxx" />
      </SiteField>
      <SiteField label="شهر" error={fields.city}>
        <input name="city" autoComplete="address-level2" className={siteInput} />
      </SiteField>
      <SiteField label="توضیحات (سایز، زمان تماس و ...)" error={fields.notes}>
        <textarea name="notes" rows={2} className={siteInput} />
      </SiteField>
      {result && !result.ok && <p className="text-xs text-red-300">{result.error}</p>}
      <button type="submit" disabled={pending} className="btn-gold h-12 w-full text-sm disabled:opacity-60">
        {pending && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{pending ? "در حال ثبت..." : "ثبت سفارش"}</span>
      </button>
    </form>
  );
}
