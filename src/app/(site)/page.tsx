import { HomeView, type HomeTab } from "@/components/HomeView";
import { listCategories, listProducts } from "@/server/catalog";

const SECTION_SIZE = 8;
const TAB_CATEGORIES = ["انگشتر", "ست و مجموعه", "گردنبند", "دستبند و النگو"];

export default async function HomePage() {
  const [products, categories] = await Promise.all([listProducts(), listCategories()]);

  const tabs: HomeTab[] = [
    { label: "همه", products: products.filter((p) => p.isFeatured).slice(0, SECTION_SIZE) },
    ...TAB_CATEGORIES.map((name) => ({
      label: name,
      products: products.filter((p) => p.category === name).slice(0, SECTION_SIZE),
    })),
  ];

  return (
    <HomeView
      categories={categories}
      newArrivals={products.slice(0, SECTION_SIZE)}
      tabs={tabs}
      totalCount={products.length}
    />
  );
}
