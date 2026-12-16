import type { Metadata } from "next";
import Link from "next/link";
import type { InquiryStatus, Prisma } from "@prisma/client";
import { Phone } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import { prisma } from "@/server/db";
import { requirePanelUser } from "@/server/auth/session";
import { formatDateFa, INQUIRY_KIND_LABELS, INQUIRY_STATUS_LABELS } from "@/server/admin/requests";
import { setInquiryStatus } from "./actions";

export const metadata: Metadata = { title: "سفارش‌ها و پیام‌ها" };

const PAGE_SIZE = 50;
const KINDS = ["all", "order", "contact", "product"] as const;
const STATUSES = ["open", "NEW", "CONTACTED", "RESERVED", "CLOSED"] as const;

const statusTone: Record<InquiryStatus, string> = {
  NEW: "bg-amber-100 text-amber-800",
  CONTACTED: "bg-sky-100 text-sky-800",
  RESERVED: "bg-violet-100 text-violet-800",
  CLOSED: "bg-slate-100 text-slate-600",
};

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; status?: string }>;
}) {
  await requirePanelUser();
  const sp = await searchParams;
  const kind = KINDS.find((k) => k === sp.kind) ?? "all";
  const status = STATUSES.find((s) => s === sp.status) ?? "open";

  const where: Prisma.InquiryWhereInput = {
    ...(kind === "all" ? {} : { kind }),
    ...(status === "open" ? { status: { not: "CLOSED" } } : { status }),
  };
  const [rows, newCount] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
      include: { product: { select: { slug: true, title: true } } },
    }),
    prisma.inquiry.count({ where: { status: "NEW" } }),
  ]);

  const href = (k: string, s: string) => `/admin/requests?kind=${k}&status=${s}`;
  const chip = (active: boolean) =>
    `rounded-full px-3 py-1 text-xs border transition ${
      active ? "bg-brand-primary text-white border-brand-primary" : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
    }`;

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl font-heading-bold text-slate-900">سفارش‌ها و پیام‌ها</h1>
        <p className="text-xs text-slate-500 mt-1">
          پیش‌سفارش‌های سبد خرید و پیام‌های فرم تماس. {newCount > 0 && <>{toPersianDigits(newCount)} مورد جدید.</>}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <Link key={k} href={href(k, status)} className={chip(k === kind)}>
            {k === "all" ? "همه" : INQUIRY_KIND_LABELS[k]}
          </Link>
        ))}
        <span className="mx-1 w-px bg-slate-200" />
        {STATUSES.map((s) => (
          <Link key={s} href={href(kind, s)} className={chip(s === status)}>
            {s === "open" ? "باز" : INQUIRY_STATUS_LABELS[s]}
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        {rows.length === 0 && <div className="admin-card px-5 py-10 text-center text-xs text-slate-500">موردی نیست.</div>}
        {rows.map((r) => (
          <article key={r.id} className="admin-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-900">{INQUIRY_KIND_LABELS[r.kind] ?? r.kind}</span>
              <span className="text-slate-400">#{toPersianDigits(r.id)}</span>
              <span className={`rounded-full px-2 py-0.5 ${statusTone[r.status]}`}>{INQUIRY_STATUS_LABELS[r.status]}</span>
              <span className="ms-auto text-slate-400">{formatDateFa(r.createdAt)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="font-medium text-slate-900">{r.fullName}</span>
              <a href={`tel:${r.mobile}`} dir="ltr" className="inline-flex items-center gap-1 text-brand-primary hover:underline">
                <Phone className="w-3.5 h-3.5" />
                {r.mobile}
              </a>
              {r.product && (
                <Link href={`/product/${r.product.slug}`} target="_blank" className="text-xs text-slate-500 hover:underline">
                  {r.product.title}
                </Link>
              )}
            </div>
            {r.message && (
              <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-xs leading-6 text-slate-700">{r.message}</p>
            )}
            <form key={r.status} action={setInquiryStatus} className="flex items-center gap-2">
              <input type="hidden" name="id" value={r.id} />
              <select name="status" defaultValue={r.status} className="admin-input w-auto py-1.5 text-xs">
                {Object.entries(INQUIRY_STATUS_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50">ثبت وضعیت</button>
            </form>
          </article>
        ))}
      </div>
      {rows.length === PAGE_SIZE && <p className="text-xs text-slate-500">{toPersianDigits(PAGE_SIZE)} مورد آخر نمایش داده شد؛ با فیلترها محدود کنید.</p>}
    </div>
  );
}
