"use client";

import { useEffect } from "react";
import Link from "next/link";

/** Shown when a page fails on the server (e.g. the database is briefly unreachable). */
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="pls-container py-24 text-center">
      <h1 className="text-gold text-2xl font-heading-bold mb-3">مشکلی پیش آمد</h1>
      <p className="text-sm text-alukas-muted leading-7 mb-8">
        صفحه در حال حاضر بارگذاری نشد. چند لحظه بعد دوباره امتحان کنید.
      </p>
      <div className="flex justify-center gap-3">
        <button type="button" onClick={reset} className="btn-gold h-11 px-7 text-sm">
          تلاش دوباره
        </button>
        <Link href="/" className="btn-ghost h-11 px-7 text-sm">
          صفحه اصلی
        </Link>
      </div>
    </div>
  );
}
