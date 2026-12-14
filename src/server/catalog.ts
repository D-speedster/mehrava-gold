/**
 * Catalog read model: published products and categories from the database,
 * with prices calculated here — never in the browser.
 */
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { priceJewelryProduct } from "./pricing/jewelry";
import type {
  JewelryPriceBreakdown,
  ProductPricingFields,
  ProfitBase,
  StorePricingDefaults,
  WageFixedBasis,
  WageType,
} from "./pricing/types";
import { getGoldRates } from "./rates/service";
import { toPricingDefaults } from "./settings";
import type { CategoryInfo, PriceBreakdown, Product, ProductPrice } from "@/types/product";

const productInclude = {
  category: true,
  images: { orderBy: { sortOrder: "asc" }, take: 2 },
} satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const PUBLISHED = { status: "PUBLISHED" } satisfies Prisma.ProductWhereInput;
const ORDER: Prisma.ProductOrderByWithRelationInput = { id: "asc" };

// ───────────────────────── Pricing ─────────────────────────

interface PricingContext {
  rate: number | null;
  defaults: StorePricingDefaults;
  showDetail: boolean;
}

const getPricingContext = cache(async (): Promise<PricingContext> => {
  const { settings, purchase } = await getGoldRates();
  return {
    rate: purchase?.rate ?? null,
    defaults: toPricingDefaults(settings),
    showDetail: settings.showPriceDetail,
  };
});

const num = (v: { toString(): string } | bigint | null): number | null => (v === null ? null : Number(v));
const lower = <T extends string>(v: string | null): T | null => (v === null ? null : (v.toLowerCase() as T));

function pricingFields(row: ProductRow): ProductPricingFields {
  return {
    weightGrams: num(row.weightGrams),
    carat: row.carat,
    wageType: lower<WageType>(row.wageType),
    wagePercent: num(row.wagePercent),
    wageFixed: num(row.wageFixed),
    wageFixedBasis: lower<WageFixedBasis>(row.wageFixedBasis),
    overhead: num(row.overhead),
    profitBase: lower<ProfitBase>(row.profitBase),
    profitPercent: num(row.profitPercent),
    profitFixed: num(row.profitFixed),
  };
}

function toBreakdown(b: JewelryPriceBreakdown, ctx: PricingContext): PriceBreakdown | null {
  return ctx.showDetail ? { goldValue: b.goldValue, wage: b.totalWage, profit: b.totalProfit } : null;
}

function priceOf(row: ProductRow, ctx: PricingContext): ProductPrice {
  if (row.pricingMode === "STANDARD") {
    return row.fixedPrice !== null && row.fixedPrice > BigInt(0)
      ? { kind: "exact", amount: Number(row.fixedPrice), breakdown: null }
      : { kind: "inquiry" };
  }
  // Coin products are not priced yet (no coin products in the catalog).
  if (row.pricingMode === "COIN" || ctx.rate === null) return { kind: "inquiry" };

  const fields = pricingFields(row);
  if (fields.weightGrams !== null) {
    const r = priceJewelryProduct(fields, ctx.rate, ctx.defaults);
    return r.ok
      ? { kind: "exact", amount: r.breakdown.finalPrice, breakdown: toBreakdown(r.breakdown, ctx) }
      : { kind: "inquiry" };
  }

  const wMin = num(row.approxWeightMin);
  if (wMin === null) return { kind: "inquiry" };
  const wMax = num(row.approxWeightMax) ?? wMin;
  const lo = priceJewelryProduct({ ...fields, weightGrams: wMin }, ctx.rate, ctx.defaults);
  const hi = priceJewelryProduct({ ...fields, weightGrams: wMax }, ctx.rate, ctx.defaults);
  if (!lo.ok || !hi.ok) return { kind: "inquiry" };
  return {
    kind: "estimate",
    min: lo.breakdown.finalPrice,
    max: hi.breakdown.finalPrice,
    breakdown: toBreakdown(lo.breakdown, ctx),
  };
}

function toProduct(row: ProductRow, ctx: PricingContext): Product {
  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    title: row.title,
    category: row.category?.name ?? "",
    categorySlug: row.category?.slug ?? "",
    image: row.images[0]?.url ?? "/images/brand/logo.png",
    hoverImage: row.images[1]?.url ?? null,
    weightText: row.weightText ?? "",
    weightMin: num(row.approxWeightMin),
    weightMax: num(row.approxWeightMax),
    caption: row.sourceCaption ?? row.description ?? "",
    isFeatured: row.isFeatured,
    isNew: row.isNew,
    price: priceOf(row, ctx),
  };
}

async function findProducts(args: Omit<Prisma.ProductFindManyArgs, "include">): Promise<Product[]> {
  const [rows, ctx] = await Promise.all([
    prisma.product.findMany({ ...args, include: productInclude }),
    getPricingContext(),
  ]);
  return rows.map((row) => toProduct(row, ctx));
}

// ───────────────────────── Categories ─────────────────────────

export const listCategories = cache(async (): Promise<CategoryInfo[]> => {
  const rows = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { _count: { select: { products: { where: PUBLISHED } } } },
  });
  return rows.map((c) => ({
    name: c.name,
    slug: c.slug,
    count: c._count.products,
    image: c.image || "/images/brand/logo.png", // a new category may have no picture yet
    description: c.description ?? "",
  }));
});

export async function getCategoryBySlug(slug: string): Promise<CategoryInfo | undefined> {
  const decoded = decodeURIComponent(slug).trim();
  return (await listCategories()).find((c) => c.slug === decoded || c.name === decoded);
}

// ───────────────────────── Products ─────────────────────────

export function listProducts(categorySlug?: string): Promise<Product[]> {
  return findProducts({
    where: { ...PUBLISHED, ...(categorySlug ? { category: { slug: categorySlug } } : {}) },
    orderBy: ORDER,
  });
}

export const countProducts = cache((): Promise<number> => prisma.product.count({ where: PUBLISHED }));

export const getProductBySlug = cache(async (slug: string): Promise<Product | undefined> => {
  const decoded = decodeURIComponent(slug).trim();
  const [product] = await findProducts({
    where: {
      ...PUBLISHED,
      OR: [
        { slug: decoded.toLowerCase() },
        { legacySlug: decoded },
        { sku: { equals: decoded, mode: "insensitive" } },
      ],
    },
    take: 1,
  });
  return product;
});

export function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  return findProducts({
    where: { ...PUBLISHED, category: { slug: product.categorySlug }, id: { not: product.id } },
    orderBy: ORDER,
    take: limit,
  });
}

export async function getProductsByIds(ids: number[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  return findProducts({ where: { ...PUBLISHED, id: { in: ids } }, orderBy: ORDER });
}

/** Search title, SKU, caption and category name; `category` is a category name or slug. */
export function searchProducts(query: string, category?: string, limit = 12): Promise<Product[]> {
  const q = query.trim();
  const contains = { contains: q, mode: "insensitive" } as const;
  const where: Prisma.ProductWhereInput = { ...PUBLISHED };
  if (category && category !== "all") {
    where.category = { OR: [{ name: category }, { slug: category }] };
  }
  if (q) {
    where.OR = [{ title: contains }, { sku: contains }, { sourceCaption: contains }, { category: { name: contains } }];
  }
  return findProducts({ where, orderBy: ORDER, take: limit });
}
