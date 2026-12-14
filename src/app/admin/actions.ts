"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { toPersianDigits } from "@/lib/persian";
import { prisma } from "@/server/db";
import { normalizeMobile } from "@/server/auth/mobile";
import { getDummyHash, verifyPassword } from "@/server/auth/password";
import { createSession, destroySession, PANEL_ROLES } from "@/server/auth/session";
import { clearFailures, recordFailure, retryAfterMs } from "@/server/auth/throttle";

export interface LoginState {
  error: string | null;
  mobile: string;
}

const loginSchema = z.object({
  mobile: z.string().trim().max(20),
  password: z.string().min(1).max(200),
  next: z.string().max(200).optional(),
});

const INVALID = "شماره موبایل یا رمز عبور اشتباه است.";

/** Only same-site admin paths are allowed as post-login targets. */
const safeNext = (next?: string) =>
  next && next.startsWith("/admin") && !next.startsWith("/admin/login") && !next.includes("//") ? next : "/admin";

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  const rawMobile = typeof formData.get("mobile") === "string" ? String(formData.get("mobile")) : "";
  if (!parsed.success) return { error: "شماره موبایل و رمز عبور را وارد کنید.", mobile: rawMobile };

  const mobile = normalizeMobile(parsed.data.mobile);
  if (!mobile) return { error: "شماره موبایل معتبر نیست.", mobile: rawMobile };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
  const keys = [`m:${mobile}`, ...(ip ? [`ip:${ip}`] : [])];
  const wait = Math.max(...keys.map((k) => retryAfterMs(k)));
  if (wait > 0) {
    const minutes = toPersianDigits(Math.ceil(wait / 60_000));
    return { error: `تلاش‌های ناموفق زیاد بود. ${minutes} دقیقه دیگر دوباره امتحان کنید.`, mobile };
  }

  const user = await prisma.user.findUnique({
    where: { mobile },
    select: { id: true, role: true, passwordHash: true },
  });
  // Always run scrypt so response time does not reveal whether the account exists.
  const valid = await verifyPassword(parsed.data.password, user?.passwordHash ?? (await getDummyHash()));

  if (!user || !user.passwordHash || !valid || !PANEL_ROLES.includes(user.role)) {
    keys.forEach((k) => recordFailure(k));
    return { error: INVALID, mobile };
  }

  keys.forEach(clearFailures);
  await createSession(user.id);
  redirect(safeNext(parsed.data.next));
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}
