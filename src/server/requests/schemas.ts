/**
 * Validation for what customers send from the site: contact messages, pre-orders and used-gold
 * requests. Pure (no database), so it is unit-tested. Error messages are shown to the customer.
 */
import { z } from "zod";
import { normalizeMobile } from "../auth/mobile";

const name = z.string().trim().min(2, "نام و نام خانوادگی را وارد کنید.").max(80, "نام بیش از حد طولانی است.");
const mobile = z
  .string()
  .transform((v, ctx) => {
    const m = normalizeMobile(v);
    if (!m) ctx.addIssue({ code: "custom", message: "شماره موبایل معتبر نیست (مثل ۰۹۱۲۳۴۵۶۷۸۹)." });
    return m ?? "";
  });
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `حداکثر ${max} کاراکتر.`)
    .optional()
    .transform((v) => v || undefined);

export const contactSchema = z.object({
  fullName: name,
  mobile,
  subject: optional(120),
  message: z.string().trim().min(5, "متن پیام را بنویسید.").max(2000, "پیام بیش از حد طولانی است."),
});

export const MAX_ORDER_LINES = 30;
export const MAX_LINE_QUANTITY = 20;

export const orderRequestSchema = z.object({
  fullName: name,
  mobile,
  city: optional(60),
  notes: optional(1000),
  items: z
    .array(
      z.object({
        id: z.number().int().positive(),
        quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
      })
    )
    .min(1, "سبد خرید خالی است.")
    .max(MAX_ORDER_LINES),
});

export const MAX_USED_GOLD_PHOTOS = 5;

export const usedGoldSchema = z.object({
  fullName: name,
  mobile,
  city: z.string().trim().min(2, "نام شهر را وارد کنید.").max(60),
  jewelryType: z.enum(["ring", "necklace", "bracelet", "earrings", "set", "other"], "نوع قطعه را انتخاب کنید."),
  purity: z.enum(["18k", "24k", "unknown"], "عیار را انتخاب کنید."),
  condition: z.enum(["like_new", "good", "damaged"], "وضعیت قطعه را انتخاب کنید."),
  hasStones: z.enum(["yes", "no", "not_sure"], "وضعیت نگین را انتخاب کنید."),
  deliveryMethod: z.enum(["in_person", "coordinated_delivery"], "روش تحویل را انتخاب کنید."),
  approxWeight: z
    .string()
    .optional()
    .transform((v, ctx) => {
      const t = (v ?? "").trim().replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٫/]/g, ".");
      if (!t) return undefined;
      const n = Number(t);
      if (!Number.isFinite(n) || n <= 0 || n > 5000) {
        ctx.addIssue({ code: "custom", message: "وزن تقریبی معتبر نیست." });
        return undefined;
      }
      return n;
    }),
  description: optional(1000),
  customerNotes: optional(1000),
});

export type FieldErrors = Record<string, string>;

/** First message per top-level field, for showing next to the inputs. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
