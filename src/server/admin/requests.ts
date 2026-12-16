/** Labels and lookups for the customer inbox in the panel (orders, messages, used-gold requests). */
import type { InquiryStatus, UsedGoldStatus } from "@prisma/client";
import { PRIVATE_UPLOAD_FOLDER, UPLOAD_URL_PREFIX } from "../uploads";

export const INQUIRY_KIND_LABELS: Record<string, string> = {
  order: "سفارش",
  contact: "پیام تماس",
  product: "استعلام محصول",
};

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  NEW: "جدید",
  CONTACTED: "تماس گرفته شد",
  RESERVED: "رزرو / در حال انجام",
  CLOSED: "بسته شد",
};

export const USED_GOLD_STATUS_LABELS: Record<UsedGoldStatus, string> = {
  NEW: "جدید",
  REVIEWING: "در حال بررسی",
  NEED_INFO: "نیاز به اطلاعات بیشتر",
  PENDING_OFFER: "در انتظار پیشنهاد",
  OFFER_SENT: "پیشنهاد اعلام شد",
  ACCEPTED: "پذیرفته شد",
  REJECTED: "رد شد",
  PENDING_DELIVERY: "در انتظار تحویل",
  FINAL_EVAL: "کارشناسی نهایی",
  PENDING_PAYMENT: "در انتظار تسویه",
  COMPLETED: "تکمیل شد",
  CANCELLED: "لغو شد",
};

export const USED_GOLD_FIELD_LABELS = {
  jewelryType: { ring: "انگشتر", necklace: "گردنبند", bracelet: "دستبند و النگو", earrings: "گوشواره", set: "ست و نیم‌ست", other: "سایر" },
  purity: { "18k": "۱۸ عیار", "24k": "۲۴ عیار", unknown: "نامشخص" },
  condition: { like_new: "در حد نو", good: "سالم با آثار استفاده", damaged: "آسیب‌دیده / شکسته" },
  hasStones: { yes: "دارد", no: "ندارد", not_sure: "مطمئن نیست" },
  deliveryMethod: { in_person: "مراجعه حضوری", coordinated_delivery: "تحویل هماهنگ‌شده" },
} as const;

export function fieldLabel(group: keyof typeof USED_GOLD_FIELD_LABELS, value: string | null): string {
  if (!value) return "—";
  return (USED_GOLD_FIELD_LABELS[group] as Record<string, string>)[value] ?? value;
}

/** Stored private photo URL (/uploads/private/...) → the panel-only route that serves it. */
export function privatePhotoUrl(stored: string): string {
  const prefix = `${UPLOAD_URL_PREFIX}${PRIVATE_UPLOAD_FOLDER}/`;
  return stored.startsWith(prefix) ? `/admin/private/${stored.slice(prefix.length)}` : stored;
}

const dateFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "Asia/Tehran",
  dateStyle: "medium",
  timeStyle: "short",
});
export const formatDateFa = (d: Date) => dateFmt.format(d);
