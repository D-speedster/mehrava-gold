import { Prisma, type ProductStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/server/db";
import { normalizeNumber, parseNumber } from "@/server/money";

export const PAGE_SIZE = 30;
export const STATUSES = ["PUBLISHED", "DRAFT", "ARCHIVED"] as const;
export const WEIGHT_FILTERS = ["exact", "approx", "none"] as const;
export type WeightFilter = (typeof WEIGHT_FILTERS)[number];

export interface ProductListQuery {
  q?: string;
  status?: ProductStatus;
  categoryId?: number;
  weight?: WeightFilter;
  page: number;
}

/** Parse list filters from the URL; unknown values are ignored. */
export function parseListQuery(sp: Record<string, string | string[] | undefined>): ProductListQuery {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).trim() : "");
  const status = one("status") as ProductStatus;
  const weight = one("weight") as WeightFilter;
  const categoryId = Number(one("category"));
  const page = Number(one("page"));
  return {
    q: one("q") || undefined,
    status: (STATUSES as readonly string[]).includes(status) ? status : undefined,
    categoryId: Number.isInteger(categoryId) && categoryId > 0 ? categoryId : undefined,
    weight: (WEIGHT_FILTERS as readonly string[]).includes(weight) ? weight : undefined,
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

const WEIGHT_WHERE: Record<WeightFilter, Prisma.ProductWhereInput> = {
  exact: { weightGrams: { not: null } },
  approx: { weightGrams: null, approxWeightMin: { not: null } },
  none: { weightGrams: null, approxWeightMin: null },
};

export async function listAdminProducts(query: ProductListQuery) {
  const and: Prisma.ProductWhereInput[] = [];
  if (query.q) {
    // Persian digits in a typed SKU or code → ASCII.
    const q = query.q.replace(/[۰-۹]/g, (d) => normalizeNumber(d));
    and.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
        { slug: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  if (query.status) and.push({ status: query.status });
  if (query.categoryId) and.push({ categoryId: query.categoryId });
  if (query.weight) and.push(WEIGHT_WHERE[query.weight]);
  const where: Prisma.ProductWhereInput = { AND: and };

  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      // Stable order (newest first): sorting by updatedAt would make rows jump while weights are entered.
      orderBy: { id: "desc" },
      skip: (query.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { category: { select: { name: true } }, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    }),
  ]);

  return {
    total,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    rows: rows.map((p) => ({
      id: p.id,
      title: p.title,
      sku: p.sku,
      status: p.status,
      category: p.category?.name ?? null,
      image: p.images[0]?.url ?? null,
      weightGrams: p.weightGrams?.toString() ?? null,
      weightText: p.weightText,
      hasApprox: p.approxWeightMin !== null,
    })),
  };
}

export function getAdminProduct(id: number) {
  return prisma.product.findUnique({
    where: { id },
    include: { images: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] } },
  });
}

// ── Validation ──────────────────────────────────────────────────────────────

const MAX_WEIGHT = 1000;

/** Optional decimal (accepts Persian digits / decimal mark); "" → null. */
const optionalWeight = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v === null || v === undefined ? null : parseNumber(v) ?? NaN),
  z.number().gt(0).max(MAX_WEIGHT).nullable(),
);

const optionalText = (max: number) =>
  z.preprocess((v) => (typeof v === "string" ? v.trim() || null : null), z.string().max(max).nullable());

const checkbox = z.preprocess((v) => v === "on" || v === "true", z.boolean());

export const SLUG_RE = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u;

export const productSchema = z
  .object({
    title: z.string().trim().min(2, "عنوان حداقل ۲ کاراکتر است.").max(200),
    sku: z
      .string()
      .trim()
      .min(2, "کد محصول الزامی است.")
      .max(64)
      .regex(/^[A-Za-z0-9_-]+$/, "کد محصول فقط حروف انگلیسی، عدد، خط تیره و زیرخط می‌پذیرد.")
      .transform((s) => s.toUpperCase()),
    slug: z.preprocess(
      (v) => (typeof v === "string" ? v.trim().toLowerCase().replace(/\s+/g, "-") : ""),
      z.string().max(120).refine((s) => s === "" || SLUG_RE.test(s), "نامک فقط حروف، عدد و خط تیره می‌پذیرد."),
    ),
    status: z.enum(STATUSES),
    categoryId: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().int().positive().nullable()),
    pricingMode: z.enum(["JEWELRY", "STANDARD"]),
    fixedPrice: z.preprocess(
      (v) => (typeof v === "string" && v.trim() === "" ? null : v === null || v === undefined ? null : parseNumber(v) ?? NaN),
      z.number().int("قیمت ثابت باید عدد صحیح (تومان) باشد.").positive().max(1e12).nullable(),
    ),
    weightGrams: optionalWeight,
    approxWeightMin: optionalWeight,
    approxWeightMax: optionalWeight,
    weightText: optionalText(100),
    shortDescription: optionalText(500),
    description: optionalText(5000),
    isFeatured: checkbox,
    isNew: checkbox,
    inStock: checkbox,
  })
  .superRefine((d, ctx) => {
    if (d.approxWeightMin !== null && d.approxWeightMax !== null && d.approxWeightMax < d.approxWeightMin) {
      ctx.addIssue({ code: "custom", path: ["approxWeightMax"], message: "حداکثر وزن حدودی نباید از حداقل کمتر باشد." });
    }
    if (d.approxWeightMin === null && d.approxWeightMax !== null) {
      ctx.addIssue({ code: "custom", path: ["approxWeightMin"], message: "حداقل وزن حدودی را هم وارد کنید." });
    }
    if (d.pricingMode === "STANDARD" && d.fixedPrice === null) {
      ctx.addIssue({ code: "custom", path: ["fixedPrice"], message: "برای قیمت ثابت، مبلغ را وارد کنید." });
    }
  });

export type ProductInput = z.infer<typeof productSchema>;

/** Validated form input → Prisma data. Pricing overrides (wage/profit) are left to store defaults. */
export function toProductData(d: ProductInput) {
  const dec = (n: number | null) => (n === null ? null : new Prisma.Decimal(n.toFixed(3)));
  return {
    title: d.title,
    sku: d.sku,
    slug: d.slug || d.sku.toLowerCase(),
    status: d.status,
    categoryId: d.categoryId,
    pricingMode: d.pricingMode,
    fixedPrice: d.fixedPrice === null ? null : BigInt(d.fixedPrice),
    weightGrams: dec(d.weightGrams),
    approxWeightMin: dec(d.approxWeightMin),
    approxWeightMax: dec(d.approxWeightMax ?? d.approxWeightMin),
    weightText: d.weightText,
    shortDescription: d.shortDescription,
    description: d.description,
    isFeatured: d.isFeatured,
    isNew: d.isNew,
    inStock: d.inStock,
  };
}

/** Exact weight entered inline in the list: "" clears it. Returns null when invalid. */
export function parseExactWeight(value: unknown): { ok: true; value: Prisma.Decimal | null } | { ok: false } {
  const r = optionalWeight.safeParse(value);
  if (!r.success) return { ok: false };
  return { ok: true, value: r.data === null ? null : new Prisma.Decimal(r.data.toFixed(3)) };
}

/** Unique-constraint violation → which field, for a friendly message. */
export function uniqueViolation(err: unknown): string | null {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    const target = String((err.meta?.target as string[] | string | undefined) ?? "");
    return target.includes("sku") ? "sku" : target.includes("slug") ? "slug" : "unknown";
  }
  return null;
}
