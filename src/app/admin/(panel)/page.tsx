import type { Metadata } from "next";
import Link from "next/link";
import { RateStatus } from "@/components/admin/RateStatus";
import { toPersianDigits } from "@/lib/persian";
import { prisma } from "@/server/db";
import { requirePanelUser } from "@/server/auth/session";
import { getGoldRates } from "@/server/rates/service";

export const metadata: Metadata = { title: "داشبورد" };

export default async function AdminDashboardPage() {
  const user = await requirePanelUser();

  const [rates, published, drafts, categories, newInquiries, newUsedGold] = await Promise.all([
    getGoldRates(),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.product.count({ where: { status: "DRAFT" } }),
    prisma.category.count(),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.usedGoldRequest.count({ where: { status: "NEW" } }),
  ]);

  const stats = [
    { label: "محصولات منتشرشده", value: published },
    { label: "پیش‌نویس‌ها", value: drafts },
    { label: "دسته‌بندی‌ها", value: categories },
    { label: "سفارش و پیام جدید", value: newInquiries, href: "/admin/requests?kind=all&status=NEW" },
    { label: "طلای کارکرده‌ی جدید", value: newUsedGold, href: "/admin/used-gold" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-heading-bold text-slate-900">داشبورد</h1>
        <p className="text-xs text-slate-500 mt-1">خوش آمدید{user.fullName ? `، ${user.fullName}` : ""}.</p>
      </div>

      <div className="space-y-2">
        <RateStatus rates={rates} />
        <Link href="/admin/rates" className="inline-block text-xs text-brand-primary hover:underline">
          مدیریت نرخ طلا ←
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {stats.map((s) => {
          const body = (
            <>
              <div className="text-xs text-slate-500">{s.label}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{toPersianDigits(s.value)}</div>
            </>
          );
          return "href" in s && s.href ? (
            <Link key={s.label} href={s.href} className={`admin-card p-4 hover:border-brand-primary/40 ${s.value > 0 ? "ring-1 ring-amber-300" : ""}`}>
              {body}
            </Link>
          ) : (
            <div key={s.label} className="admin-card p-4">
              {body}
            </div>
          );
        })}
      </div>
    </div>
  );
}
