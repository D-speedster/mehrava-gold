import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { requirePanelUser } from "@/server/auth/session";
import { logout } from "../actions";

const ROLE_LABEL = { ADMIN: "مدیر", OPERATOR: "اپراتور", CUSTOMER: "مشتری" } as const;

export default async function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requirePanelUser();

  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <aside className="bg-white border-b md:border-b-0 md:border-l border-slate-200 p-4 md:min-h-screen flex flex-col gap-6">
        <Link href="/admin" className="flex items-center gap-2.5 px-1">
          <span className="w-9 h-9 rounded-lg bg-brand-primary flex items-center justify-center">
            <img src="/images/brand/logo.png" alt="" className="w-6 h-6 object-contain" />
          </span>
          <span className="font-heading-bold text-slate-900">پنل مهرآوا</span>
        </Link>
        <AdminNav />
      </aside>

      <div className="min-w-0 flex flex-col">
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            <span className="font-medium text-slate-800">{user.fullName || user.mobile}</span>
            <span className="mx-1.5">·</span>
            <span>{ROLE_LABEL[user.role]}</span>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>مشاهده سایت</span>
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>خروج</span>
              </button>
            </form>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
