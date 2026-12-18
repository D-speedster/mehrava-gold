import type { Metadata } from "next";
import { ArchiveView } from "@/components/ArchiveView";
import { listCategories, listProducts } from "@/server/catalog";

export const metadata: Metadata = {
  title: "فروشگاه محصولات",
  description:
    "مشاهده و خرید تمامی محصولات طلای ۱۸ عیار گالری مهرآوا: انگشتر، گردنبند، دستبند و النگو، گوشواره، زنجیر و ست.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const [params, products, categories] = await Promise.all([searchParams, listProducts(), listCategories()]);
  return (
    <ArchiveView
      // A new search from the header must reset the shop's filters, also when already on /shop.
      key={`${params.q ?? ""}|${params.sort ?? ""}`}
      products={products}
      categories={categories}
      totalCount={products.length}
      initialQuery={params.q ?? ""}
      initialSort={params.sort === "light" ? "light" : undefined}
    />
  );
}
