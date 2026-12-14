import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getSessionUser, PANEL_ROLES } from "@/server/auth/session";

export const metadata: Metadata = { title: "ورود" };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  if (user && PANEL_ROLES.includes(user.role)) redirect("/admin");

  const { next } = await searchParams;

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-xl bg-brand-primary flex items-center justify-center mb-3">
            <img src="/images/brand/logo.png" alt="" className="w-10 h-10 object-contain" />
          </div>
          <h1 className="text-lg font-heading-bold text-slate-900">پنل مدیریت مهرآوا</h1>
          <p className="text-xs text-slate-500 mt-1">برای ادامه وارد حساب خود شوید</p>
        </div>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
