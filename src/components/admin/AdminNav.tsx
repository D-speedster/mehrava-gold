"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coins, FolderTree, Gem, Inbox, LayoutDashboard, Recycle, Settings, type LucideIcon } from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

// Sections are added here as each admin phase is built.
const NAV: NavItem[] = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard },
  { href: "/admin/requests", label: "سفارش‌ها و پیام‌ها", icon: Inbox },
  { href: "/admin/used-gold", label: "خرید طلای کارکرده", icon: Recycle },
  { href: "/admin/rates", label: "نرخ طلا", icon: Coins },
  { href: "/admin/products", label: "محصولات", icon: Gem },
  { href: "/admin/categories", label: "دسته‌بندی‌ها", icon: FolderTree },
  { href: "/admin/settings", label: "تنظیمات سایت", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 transition ${
              active ? "bg-brand-primary text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
