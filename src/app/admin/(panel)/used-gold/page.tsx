import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma, UsedGoldStatus } from "@prisma/client";
import { Phone } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import { prisma } from "@/server/db";
import { requirePanelUser } from "@/server/auth/session";
import { fieldLabel, formatDateFa, privatePhotoUrl, USED_GOLD_STATUS_LABELS } from "@/server/admin/requests";
import { setUsedGoldStatus } from "../requests/actions";

export const metadata: Metadata = { title: "خرید طلای کارکرده" };

const PAGE_SIZE = 30;
const CLOSED: UsedGoldStatus[] = ["COMPLETED", "REJECTED", "CANCELLED"];

export default async function UsedGoldPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await requirePanelUser();
  const view = (await searchParams).view === "closed" ? "closed" : (await searchParams).view === "all" ? "all" : "open";
  const where: Prisma.UsedGoldRequestWhereInput =
    view === "all" ? {} : view === "closed" ? { status: { in: CLOSED } } : { status: { notIn: CLOSED } };

  const rows = await prisma.usedGoldRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: PAGE_SIZE,
    include: {
      photos: { orderBy: { id: "asc" } },
      events: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  const chip = (active: boolean) =>
    `rounded-full px-3 py-1 text-xs border transition ${
      active ? "bg-brand-primary text-white border-brand-primary" : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
    }`;

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl font-heading-bold text-slate-900">خرید طلای کارکرده</h1>
        <p className="text-xs text-slate-500 mt-1">درخواست‌های فرم «فروش طلا». تصاویر فقط در پنل دیده می‌شوند.</p>
      </div>

      <div className="flex gap-2">
        {(["open", "closed", "all"] as const).map((v) => (
          <Link key={v} href={`/admin/used-gold?view=${v}`} className={chip(v === view)}>
            {v === "open" ? "در جریان" : v === "closed" ? "بسته‌شده" : "همه"}
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        {rows.length === 0 && <div className="admin-card px-5 py-10 text-center text-xs text-slate-500">موردی نیست.</div>}
        {rows.map((r) => (
          <article key={r.id} className="admin-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-900">درخواست #{toPersianDigits(r.id)}</span>
              <span className={`rounded-full px-2 py-0.5 ${r.status === "NEW" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700"}`}>
                {USED_GOLD_STATUS_LABELS[r.status]}
              </span>
              <span className="ms-auto text-slate-400">{formatDateFa(r.createdAt)}</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="font-medium text-slate-900">{r.fullName}</span>
              <a href={`tel:${r.mobile}`} dir="ltr" className="inline-flex items-center gap-1 text-brand-primary hover:underline">
                <Phone className="w-3.5 h-3.5" />
                {r.mobile}
              </a>
              {r.city && <span className="text-xs text-slate-500">{r.city}</span>}
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-xs">
              {[
                ["نوع", fieldLabel("jewelryType", r.jewelryType)],
                ["عیار", fieldLabel("purity", r.purity)],
                ["وزن تقریبی", r.approxWeight ? `${toPersianDigits(r.approxWeight.toString())} گرم` : "—"],
                ["وضعیت قطعه", fieldLabel("condition", r.condition)],
                ["سنگ / نگین", fieldLabel("hasStones", r.hasStones)],
                ["تحویل", fieldLabel("deliveryMethod", r.deliveryMethod)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-slate-400">{k}</dt>
                  <dd className="text-slate-800">{v}</dd>
                </div>
              ))}
            </dl>

            {(r.description || r.customerNotes) && (
              <div className="rounded-lg bg-slate-50 p-3 text-xs leading-6 text-slate-700 space-y-1 whitespace-pre-wrap">
                {r.description && <p>توضیح قطعه: {r.description}</p>}
                {r.customerNotes && <p>یادداشت مشتری: {r.customerNotes}</p>}
              </div>
            )}

            {r.photos.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {r.photos.map((p) => (
                  <a key={p.id} href={privatePhotoUrl(p.path)} target="_blank" rel="noopener" className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={privatePhotoUrl(p.path)} alt="" loading="lazy" className="h-20 w-20 rounded-lg border border-slate-200 object-cover" />
                  </a>
                ))}
              </div>
            )}

            <form key={`${r.status}-${r.events[0]?.id ?? 0}`} action={setUsedGoldStatus} className="flex flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={r.id} />
              <select name="status" defaultValue={r.status} className="admin-input w-auto py-1.5 text-xs">
                {Object.entries(USED_GOLD_STATUS_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              <input name="note" placeholder="یادداشت داخلی (اختیاری)" className="admin-input flex-1 min-w-[12rem] py-1.5 text-xs" />
              <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50">ثبت</button>
            </form>

            {r.events.length > 0 && (
              <ul className="border-t border-slate-100 pt-3 space-y-1 text-[11px] text-slate-500">
                {r.events.map((e) => (
                  <li key={e.id}>
                    {formatDateFa(e.createdAt)} — {e.toStatus ? USED_GOLD_STATUS_LABELS[e.toStatus] : ""}
                    {e.note ? ` · ${e.note}` : ""}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
