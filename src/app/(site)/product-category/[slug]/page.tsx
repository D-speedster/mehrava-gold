import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArchiveView } from "@/components/ArchiveView";
import { countProducts, getCategoryBySlug, listCategories, listProducts } from "@/server/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return { title: "دسته‌بندی یافت نشد" };

  return {
    title: cat.name,
    description: cat.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) notFound();

  const [products, categories, totalCount] = await Promise.all([
    listProducts(cat.slug),
    listCategories(),
    countProducts(),
  ]);

  return (
    <ArchiveView products={products} categories={categories} totalCount={totalCount} initialCategory={cat} />
  );
}
