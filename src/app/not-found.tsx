import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[100svh] bg-brand-primary flex items-center justify-center px-6 text-center">
      <div className="gold-glow relative max-w-sm">
        <p className="eyebrow mb-3">خطای ۴۰۴</p>
        <h1 className="text-gold text-3xl font-heading-bold mb-3">صفحه پیدا نشد</h1>
        <p className="text-sm text-alukas-muted leading-7 mb-8">
          ممکن است این محصول دیگر موجود نباشد یا نشانی صفحه تغییر کرده باشد.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/" className="btn-gold h-11 px-7 text-sm">
            صفحه اصلی
          </Link>
          <Link href="/shop" className="btn-ghost h-11 px-7 text-sm">
            فروشگاه
          </Link>
        </div>
      </div>
    </main>
  );
}
