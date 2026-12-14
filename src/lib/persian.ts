const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

const JALALI_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

/**
 * Matches Mehrava_Gold_Helpers::format_toman_fa()
 * Formats integer Toman with Persian comma separator and Persian digits + " تومان"
 */
export function formatTomanFa(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "،");
  return `${toPersianDigits(formatted)} تومان`;
}

/**
 * Matches Mehrava_Gold_Helpers::format_jalali_short()
 * Uses Intl.DateTimeFormat with Asia/Tehran and fa-IR-u-ca-persian
 */
export function formatJalaliShort(unixSeconds: number): string {
  try {
    const date = new Date(unixSeconds * 1000);
    const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
      timeZone: "Asia/Tehran",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);

    const getPart = (type: string) =>
      parts.find((p) => p.type === type)?.value ?? "";
    const monthNum = parseInt(getPart("month"), 10);
    const dayNum = parseInt(getPart("day"), 10);
    const hour = getPart("hour").padStart(2, "0");
    const minute = getPart("minute").padStart(2, "0");

    const monthName = JALALI_MONTHS[monthNum - 1] ?? "";
    return `${toPersianDigits(dayNum)} ${monthName}، ${toPersianDigits(hour)}:${toPersianDigits(minute)}`;
  } catch {
    return "";
  }
}
