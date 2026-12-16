import type { MetadataRoute } from "next";
import { prisma } from "@/server/db";
import { siteUrl } from "@/lib/site-url";

// Built per request (cheap), so new products show up at once and the build needs no database.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true, updatedAt: true } }),
  ]);

  const pages = ["", "/shop", "/sell-used-gold", "/about-us", "/contact"].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: "daily" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  return [
    ...pages,
    ...categories.map((c) => ({ url: `${base}/product-category/${encodeURIComponent(c.slug)}`, lastModified: c.updatedAt, priority: 0.8 })),
    ...products.map((p) => ({ url: `${base}/product/${encodeURIComponent(p.slug)}`, lastModified: p.updatedAt, priority: 0.6 })),
  ];
}
