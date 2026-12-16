"use server";

import { revalidatePath } from "next/cache";
import { failure, success, type FormState } from "@/components/admin/form-state";
import { requirePanelUser } from "@/server/auth/session";
import { prisma } from "@/server/db";
import { getStoreSettings } from "@/server/settings";
import { saveSiteSettings } from "@/server/site-settings";
import { formDataToObject, siteSettingsFormSchema, type SiteSettings } from "@/lib/site-settings";

// Checkbox fields: unchecked boxes are absent from FormData, so they are read explicitly.
const SETTINGS_BOOLEANS = ["header.showTopbar"] as const;

/** Site content (contact, header, footer, social, eNamad, SEO) and the header-rate switch. Admin only. */
export async function updateSiteSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requirePanelUser();
  if (user.role !== "ADMIN") return failure("فقط مدیر می‌تواند تنظیمات سایت را تغییر دهد.");

  const parsed = siteSettingsFormSchema.safeParse(formDataToObject(formData, SETTINGS_BOOLEANS));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".");
      fields[key] ??= issue.message;
    }
    return failure("بعضی فیلدها معتبر نیستند؛ موارد قرمز را اصلاح کنید.", fields);
  }

  await saveSiteSettings(parsed.data as SiteSettings, user.id);
  await getStoreSettings(); // ensure the store settings row exists
  await prisma.storeSettings.update({
    where: { id: 1 },
    data: { headerRateEnabled: formData.get("headerRateEnabled") === "on" },
  });
  revalidatePath("/", "layout");
  return success("تنظیمات سایت ذخیره شد و روی سایت اعمال شد.");
}
