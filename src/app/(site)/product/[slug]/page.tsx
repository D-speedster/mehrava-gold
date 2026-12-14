import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SingleProductView } from "@/components/SingleProductView";
import { getProductBySlug, getRelatedProducts } from "@/server/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول یافت نشد" };

  return {
    title: product.title,
    description: `${product.title} — دسته‌بندی ${product.category}${
      product.weightText ? ` | وزن حدودی: ${product.weightText}` : ""
    } | گالری طلا و جواهر مهرآوا`,
    openGraph: {
      title: product.title,
      images: [product.image],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);

  return <SingleProductView product={product} related={related} />;
}
