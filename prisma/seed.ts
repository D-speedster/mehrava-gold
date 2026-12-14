/**
 * Seed: store settings, 6 categories and the 288 Hermus products from prisma/data/products.json.
 * Settings are created once (auto rate mode, provider unit from MEHRAVA_GOLD_ONEAPI_UNIT) and never
 * overwritten, so later admin changes survive a re-seed.
 * Products have no exact weight yet → they price as «استعلام قیمت» until an admin sets weightGrams.
 * Idempotent: upserts by slug / sku.
 */
import { PrismaClient } from "@prisma/client";
import products from "./data/products.json";

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: "انگشتر", slug: "انگشتر", image: "/images/brand/promo-ring.jpg", description: "کلکسیون متنوع انگشترهای طلای ۱۸ عیار با طراحی‌های مدرن و کلاسیک" },
  { name: "ست و مجموعه", slug: "ست-و-مجموعه", image: "/images/brand/promo-set.jpg", description: "ست‌های هماهنگ گردنبند، گوشواره و دستبند طلای ۱۸ عیار مهرآوا" },
  { name: "گردنبند", slug: "گردنبند", image: "/images/products/hermus-tg-0151.jpg", description: "گردنبندها و آویزهای ظریف و مجلسی طلای ۱۸ عیار" },
  { name: "دستبند و النگو", slug: "دستبند-و-النگو", image: "/images/brand/promo-bracelet.jpg", description: "دستبندها و النگوهای طلای ۱۸ عیار مناسب استایل روزمره و مجلسی" },
  { name: "گوشواره", slug: "گوشواره", image: "/images/products/hermus-tg-0143.jpg", description: "گوشواره‌های طلای ۱۸ عیار در مدل‌های میخی، آویز و حلقه‌ای" },
  { name: "زنجیر", slug: "زنجیر", image: "/images/products/hermus-tg-0162.jpg", description: "انواع زنجیرهای طلای ۱۸ عیار با بافت‌های ظریف و مقاوم" },
];

interface SeedProduct {
  sku: string;
  slug: string;
  title: string;
  category: string;
  image: string;
  weightText: string;
  weightMin: number | null;
  weightMax: number | null;
  caption: string;
  isFeatured: boolean;
  isNew: boolean;
}

async function main() {
  const envUnit = (process.env.MEHRAVA_GOLD_ONEAPI_UNIT ?? "").trim().toLowerCase();
  const providerUnit = envUnit === "toman" || envUnit === "rial" ? envUnit : "unknown";
  await prisma.storeSettings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, rateMode: "auto", rateProvider: "oneapi", providerUnit },
  });

  const categoryIds = new Map<string, number>();
  for (const [i, c] of CATEGORIES.entries()) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, image: c.image, description: c.description, sortOrder: i },
      create: { ...c, sortOrder: i },
    });
    categoryIds.set(c.name, row.id);
  }

  let count = 0;
  for (const p of products as SeedProduct[]) {
    const data = {
      slug: p.slug,
      title: p.title,
      shortDescription: `کد داخلی: ${p.sku}`,
      status: "PUBLISHED" as const,
      categoryId: categoryIds.get(p.category) ?? null,
      isFeatured: p.isFeatured,
      isNew: p.isNew,
      weightText: p.weightText || null,
      approxWeightMin: p.weightMin,
      approxWeightMax: p.weightMax,
      sourceCaption: p.caption,
      pricingMode: "JEWELRY" as const,
      carat: 18,
    };
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: data,
      create: {
        sku: p.sku,
        ...data,
        images: { create: [{ url: p.image, alt: p.title, sortOrder: 0 }] },
      },
    });
    count++;
  }

  console.log(`Seeded settings, ${CATEGORIES.length} categories, ${count} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
