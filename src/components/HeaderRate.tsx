"use client";

import { useStore } from "@/context/StoreContext";

/** Compact live 18k gold rate, shown inside the main (sticky) header. */
export function HeaderRate({ className = "" }: { className?: string }) {
  const { goldRate, goldLoading } = useStore();
  const available = !!goldRate?.available;

  let value: string;
  if (available) value = goldRate!.priceFormatted;
  else if (goldLoading && !goldRate) value = "در حال دریافت…";
  else value = "نرخ در دسترس نیست";

  const title = available && goldRate!.timeText ? `به‌روزرسانی ${goldRate!.timeText}` : undefined;

  return (
    <div
      title={title}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-sm border border-brand-secondary/30 bg-brand-primary-dark/70 px-2.5 py-1.5 text-xs ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
          available ? (goldRate!.isStale ? "bg-amber-400" : "bg-emerald-400") : "bg-alukas-muted"
        }`}
      />
      <span className="text-alukas-muted">طلای ۱۸ عیار</span>
      <span className={available ? "font-bold text-brand-secondary" : "text-alukas-muted"}>{value}</span>
    </div>
  );
}
