export type JewelryType =
  | "ring"
  | "necklace"
  | "bracelet"
  | "earrings"
  | "set"
  | "other";

export type GoldPurity = "18k" | "24k" | "unknown";

export type ItemCondition = "like_new" | "good" | "damaged";

export type StoneStatus = "yes" | "no" | "not_sure";

export type DeliveryMethod = "in_person" | "coordinated_delivery";

export interface UploadedPhoto {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  sizeBytes: number;
}

export interface UsedGoldFormData {
  jewelryType: JewelryType | "";
  purity: GoldPurity | "";
  approximateWeight: string;
  condition: ItemCondition | "";
  hasStones: StoneStatus | "";
  description: string;
  photos: UploadedPhoto[];
  fullName: string;
  mobile: string;
  city: string;
  deliveryMethod: DeliveryMethod | "";
  customerNotes: string;
  consentAccepted: boolean;
}

export interface UsedGoldSubmissionResult {
  isDemo: true;
  referenceLabel: string;
  submittedAt: string;
}

export const JEWELRY_TYPE_LABELS: Record<JewelryType, string> = {
  ring: "انگشتر",
  necklace: "گردنبند",
  bracelet: "دستبند و النگو",
  earrings: "گوشواره",
  set: "ست و نیم‌ست",
  other: "سایر موارد",
};

export const PURITY_LABELS: Record<GoldPurity, string> = {
  "18k": "۱۸ عیار (۷۵۰)",
  "24k": "۲۴ عیار",
  unknown: "نامشخص / مطمئن نیستم",
};

export const CONDITION_LABELS: Record<ItemCondition, string> = {
  like_new: "در حد نو و بسیار سالم",
  good: "کارکرده، وضعیت مناسب",
  damaged: "آسیب‌دیده یا شکسته",
};

export const STONE_LABELS: Record<StoneStatus, string> = {
  yes: "بله، دارای سنگ یا نگین است",
  no: "خیر، بدون سنگ و نگین",
  not_sure: "مطمئن نیستم",
};

export const DELIVERY_LABELS: Record<DeliveryMethod, string> = {
  in_person: "مراجعه حضوری به گالری مهرآوا",
  coordinated_delivery: "درخواست هماهنگی برای تحویل/ارسال",
};

export function normalizeDigitsToEnglish(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/٫/g, ".");
}

export function isValidIranMobile(input: string): boolean {
  const clean = normalizeDigitsToEnglish(input).replace(/[\s-]/g, "");
  return /^09\d{9}$/.test(clean);
}

/**
 * Isolated submission adapter.
 * In this frontend-only migration phase, no backend endpoint exists.
 * Replace this function with an API call when backend integration is added.
 */
export async function submitUsedGoldRequestDemo(
  _data: UsedGoldFormData
): Promise<UsedGoldSubmissionResult> {
  return {
    isDemo: true,
    referenceLabel: "DEMO-FRONTEND-PREVIEW",
    submittedAt: new Date().toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}
