import { HomeView } from "@/components/HomeView";
import { listCategories, listProducts } from "@/server/catalog";

const RAIL_SIZE = 10;
/** «طلای سبک»: pieces whose (exact or upper approximate) weight is at most this many grams. */
const LIGHT_MAX_GRAMS = 3;

export default async function HomePage() {
  const [products, categories] = await Promise.all([listProducts(), listCategories()]);

  const weightOf = (p: (typeof products)[number]) => p.weightMax ?? p.weightMin;
  const lightGold = products
    .filter((p) => {
      const w = weightOf(p);
      return w !== null && w <= LIGHT_MAX_GRAMS;
    })
    .sort((a, b) => (weightOf(a) ?? 0) - (weightOf(b) ?? 0))
    .slice(0, RAIL_SIZE);

  const featured = products.filter((p) => p.isFeatured).slice(0, RAIL_SIZE);

  return (
    <HomeView
      categories={categories}
      lightGold={lightGold}
      lightMaxGrams={LIGHT_MAX_GRAMS}
      featured={featured.length > 0 ? featured : products.slice(0, RAIL_SIZE)}
    />
  );
}
