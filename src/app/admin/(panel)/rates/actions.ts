"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { failure, success, type FormState } from "@/components/admin/form-state";
import { formatTomanFa } from "@/lib/persian";
import { prisma } from "@/server/db";
import { MIN_GOLD_RATE, parseNumber } from "@/server/money";
import { requirePanelUser } from "@/server/auth/session";
import { recordManualRate, refreshRateNow } from "@/server/rates/service";
import { getStoreSettings } from "@/server/settings";

/** Save a manual 18k rate and switch the store to manual mode. Admin and operator. */
export async function setManualRate(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requirePanelUser();
  const rate = parseNumber(formData.get("rate"));
  if (rate === null || rate < MIN_GOLD_RATE) {
    return failure(`نرخ معتبر نیست؛ باید حداقل ${formatTomanFa(MIN_GOLD_RATE)} برای هر گرم باشد.`);
  }
  if (rate > 1_000_000_000) return failure("نرخ وارد‌شده بیش از حد بزرگ است؛ واحد تومان است، نه ریال.");

  await recordManualRate(rate, user.id);
  await getStoreSettings(); // ensure the settings row exists
  await prisma.storeSettings.update({ where: { id: 1 }, data: { rateMode: "manual" } });
  revalidatePath("/", "layout");
  return success(`نرخ ${formatTomanFa(rate)} ثبت شد و حالت نرخ روی «دستی» قرار گرفت.`);
}

/** Fetch the active provider now. Admin and operator. */
export async function fetchRateNow(_prev: FormState): Promise<FormState> {
  await requirePanelUser();
  const settings = await getStoreSettings();
  const result = await refreshRateNow(settings);
  revalidatePath("/", "layout");
  return result.ok ? success("نرخ با موفقیت از ارائه‌دهنده دریافت شد.") : failure(result.error ?? "دریافت نرخ ناموفق بود.");
}

const settingsSchema = z.object({
  rateMode: z.enum(["auto", "manual"]),
  rateProvider: z.enum(["oneapi", "talasanj"]),
  providerUnit: z.enum(["toman", "rial", "unknown"]),
  fetchIntervalMin: z.coerce.number().int().min(5).max(1440),
  maxRateAgeMin: z.coerce.number().int().min(10).max(10080),
});

/** Rate mode, provider and timing. Admin only. */
export async function updateRateSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requirePanelUser();
  if (user.role !== "ADMIN") return failure("فقط مدیر می‌تواند تنظیمات نرخ را تغییر دهد.");

  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return failure("مقادیر معتبر نیست: فاصله‌ی دریافت ۵ تا ۱۴۴۰ دقیقه و اعتبار نرخ ۱۰ تا ۱۰۰۸۰ دقیقه.");
  }

  await getStoreSettings(); // ensure the settings row exists
  await prisma.storeSettings.update({ where: { id: 1 }, data: parsed.data });
  revalidatePath("/", "layout");
  return success("تنظیمات نرخ ذخیره شد.");
}
