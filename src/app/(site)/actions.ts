"use server";

/**
 * What customers send from the site. Everything is validated again here (the browser checks are
 * only for convenience), rate limited per IP, and stored for the team in the admin panel.
 */
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/server/db";
import { getProductsByIds } from "@/server/catalog";
import { clientIp } from "@/server/client-ip";
import { recordFailure, retryAfterMs } from "@/server/auth/throttle";
import { deleteUpload, PRIVATE_UPLOAD_FOLDER, saveImage } from "@/server/uploads";
import { formatPriceShort, priceFrom } from "@/lib/price";
import { formatTomanFa, toPersianDigits } from "@/lib/persian";
import {
  contactSchema,
  fieldErrors,
  MAX_USED_GOLD_PHOTOS,
  orderRequestSchema,
  usedGoldSchema,
  type FieldErrors,
} from "@/server/requests/schemas";

export type SubmitResult =
  | { ok: true; reference: string }
  | { ok: false; error: string; fields?: FieldErrors };

const INVALID = "لطفاً موارد مشخص‌شده را اصلاح کنید.";
const FAILED = "ثبت درخواست انجام نشد. چند دقیقه بعد دوباره امتحان کنید یا با ما تماس بگیرید.";

/** Up to 5 submissions of each kind per IP in 15 minutes (shared in-memory window with the login throttle). */
async function rateLimited(kind: string): Promise<string | null> {
  const ip = await clientIp();
  if (!ip) return null;
  const key = `req:${kind}:${ip}`;
  if (retryAfterMs(key) > 0) return "درخواست‌های زیادی ثبت کرده‌اید. کمی بعد دوباره امتحان کنید.";
  recordFailure(key);
  return null;
}

/** Bots fill every field; people never see this one. */
const isBot = (formData: FormData) => String(formData.get("website") ?? "") !== "";

const text = (formData: FormData, key: string) => {
  const v = formData.get(key);
  return typeof v === "string" ? v : undefined;
};

const reference = (prefix: string, id: number) => `${prefix}-${toPersianDigits(id)}`;

export async function submitContactMessage(formData: FormData): Promise<SubmitResult> {
  if (isBot(formData)) return { ok: true, reference: "" };
  const parsed = contactSchema.safeParse({
    fullName: text(formData, "fullName"),
    mobile: text(formData, "mobile") ?? "",
    subject: text(formData, "subject"),
    message: text(formData, "message"),
  });
  if (!parsed.success) return { ok: false, error: INVALID, fields: fieldErrors(parsed.error) };

  const limited = await rateLimited("contact");
  if (limited) return { ok: false, error: limited };

  const { fullName, mobile, subject, message } = parsed.data;
  try {
    const row = await prisma.inquiry.create({
      data: { kind: "contact", fullName, mobile, message: subject ? `موضوع: ${subject}\n\n${message}` : message },
    });
    return { ok: true, reference: reference("C", row.id) };
  } catch (err) {
    console.error("[requests] contact message failed", err);
    return { ok: false, error: FAILED };
  }
}

export async function submitOrderRequest(input: {
  fullName: string;
  mobile: string;
  city?: string;
  notes?: string;
  items: { id: number; quantity: number }[];
  website?: string;
}): Promise<SubmitResult> {
  if (input.website) return { ok: true, reference: "" };
  const parsed = orderRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID, fields: fieldErrors(parsed.error) };

  const limited = await rateLimited("order");
  if (limited) return { ok: false, error: limited };

  const { fullName, mobile, city, notes, items } = parsed.data;
  try {
    // Titles and prices come from the database, never from the browser.
    const products = new Map((await getProductsByIds(items.map((i) => i.id))).map((p) => [p.id, p]));
    const lines = items.flatMap(({ id, quantity }) => {
      const p = products.get(id);
      return p ? [{ p, quantity }] : [];
    });
    if (lines.length === 0) return { ok: false, error: "محصولات سبد دیگر موجود نیستند. صفحه را تازه کنید." };

    const total = lines.reduce((sum, { p, quantity }) => sum + (priceFrom(p.price) ?? 0) * quantity, 0);
    const message = [
      ...lines.map(
        ({ p, quantity }) =>
          `• ${p.title} (کد ${p.sku}${p.weightText ? ` · ${p.weightText}` : ""}) × ${toPersianDigits(quantity)} — ${
            formatPriceShort(p.price) ?? "استعلام قیمت"
          }`
      ),
      total > 0 ? `جمع برآوردی هنگام ثبت: ${formatTomanFa(total)}` : "",
      city ? `شهر: ${city}` : "",
      notes ? `توضیحات مشتری: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const row = await prisma.inquiry.create({
      data: { kind: "order", fullName, mobile, message, productId: lines.length === 1 ? lines[0].p.id : null },
    });
    return { ok: true, reference: reference("O", row.id) };
  } catch (err) {
    console.error("[requests] order request failed", err);
    return { ok: false, error: FAILED };
  }
}

export async function submitUsedGoldRequest(formData: FormData): Promise<SubmitResult> {
  if (isBot(formData)) return { ok: true, reference: "" };
  const parsed = usedGoldSchema.safeParse({
    fullName: text(formData, "fullName"),
    mobile: text(formData, "mobile") ?? "",
    city: text(formData, "city"),
    jewelryType: text(formData, "jewelryType"),
    purity: text(formData, "purity"),
    condition: text(formData, "condition"),
    hasStones: text(formData, "hasStones"),
    deliveryMethod: text(formData, "deliveryMethod"),
    approxWeight: text(formData, "approxWeight"),
    description: text(formData, "description"),
    customerNotes: text(formData, "customerNotes"),
  });
  if (!parsed.success) return { ok: false, error: INVALID, fields: fieldErrors(parsed.error) };

  const files = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { ok: false, error: "حداقل یک تصویر از قطعه لازم است.", fields: { photos: "حداقل یک تصویر لازم است." } };
  if (files.length > MAX_USED_GOLD_PHOTOS) return { ok: false, error: `حداکثر ${toPersianDigits(MAX_USED_GOLD_PHOTOS)} تصویر مجاز است.` };

  const limited = await rateLimited("used-gold");
  if (limited) return { ok: false, error: limited };

  const token = randomBytes(12).toString("base64url");
  const ip = await clientIp();
  // Customer photos are private: stored outside the public uploads and served only to the panel.
  const folder = `${PRIVATE_UPLOAD_FOLDER}/used-gold/${token}`;
  const saved: { url: string; mime: string; size: number }[] = [];
  try {
    for (const file of files) {
      const res = await saveImage(file, folder);
      if (!res.ok) {
        await Promise.all(saved.map((s) => deleteUpload(s.url)));
        return { ok: false, error: res.error, fields: { photos: res.error } };
      }
      saved.push({ url: res.url, mime: res.mime, size: file.size });
    }

    const d = parsed.data;
    const row = await prisma.usedGoldRequest.create({
      data: {
        trackingToken: token,
        fullName: d.fullName,
        mobile: d.mobile,
        city: d.city,
        jewelryType: d.jewelryType,
        purity: d.purity,
        condition: d.condition,
        hasStones: d.hasStones,
        deliveryMethod: d.deliveryMethod,
        approxWeight: d.approxWeight,
        description: d.description,
        customerNotes: d.customerNotes,
        submitIpHash: ip ? createHash("sha256").update(ip).digest("hex") : null,
        photos: { create: saved.map((s) => ({ path: s.url, mime: s.mime, sizeBytes: s.size })) },
        events: { create: { type: "status", toStatus: "NEW", note: "ثبت توسط مشتری" } },
      },
    });
    return { ok: true, reference: reference("G", row.id) };
  } catch (err) {
    console.error("[requests] used-gold request failed", err);
    await Promise.all(saved.map((s) => deleteUpload(s.url)));
    return { ok: false, error: FAILED };
  }
}
