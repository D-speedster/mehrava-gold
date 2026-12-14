import { z } from "zod";
import { prisma } from "@/server/db";
import { SLUG_RE } from "./products";

export function listAdminCategories() {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { _count: { select: { products: true } } },
  });
}

export function getAdminCategory(id: number) {
  return prisma.category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } });
}

const optionalText = (max: number) =>
  z.preprocess((v) => (typeof v === "string" ? v.trim() || null : null), z.string().max(max).nullable());

export const categorySchema = z.object({
  name: z.string().trim().min(2, "نام حداقل ۲ کاراکتر است.").max(80, "نام حداکثر ۸۰ کاراکتر است."),
  slug: z.preprocess(
    (v) => (typeof v === "string" ? v.trim().toLowerCase().replace(/\s+/g, "-") : ""),
    z.string().max(80).refine((s) => s === "" || SLUG_RE.test(s), "نامک فقط حروف، عدد و خط تیره می‌پذیرد."),
  ),
  description: optionalText(500),
});

export type CategoryInput = z.infer<typeof categorySchema>;

/** Slug defaults to the name with spaces → dashes (categories use Persian slugs, e.g. «ست-و-مجموعه»). */
export function toCategoryData(d: CategoryInput) {
  return {
    name: d.name,
    slug:
      d.slug ||
      d.name
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, "")
        .trim()
        .replace(/[\s-]+/g, "-")
        .replace(/^-|-$/g, ""),
    description: d.description,
  };
}
