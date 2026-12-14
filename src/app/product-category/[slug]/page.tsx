import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArchiveView } from "@/components/ArchiveView";
import { CATEGORIES, getCategoryBySlug } from "@/lib/catalog";

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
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
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  return <ArchiveView initialCategory={cat} />;
}
