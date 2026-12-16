import React from "react";

/** Input style for customer forms on the site (16px on phones so iOS Safari does not zoom in). */
export const siteInput =
  "w-full rounded-md border border-alukas-border bg-brand-primary px-3 py-2.5 text-base sm:text-xs text-white placeholder:text-alukas-muted outline-none transition-colors focus:border-brand-secondary aria-[invalid=true]:border-red-400/70";

/** Label + control + error line for customer forms. */
export function SiteField({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] text-alukas-muted">{label}</span>
      {children}
      {error && <span className="block text-[11px] text-red-300">{error}</span>}
    </label>
  );
}

/** Hidden from people; bots that fill every field get silently ignored on the server. */
export function HoneypotField() {
  return (
    <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
  );
}
