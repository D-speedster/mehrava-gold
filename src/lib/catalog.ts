import productsRaw from "@/data/products.json";
import type { CategoryInfo, Product } from "@/types/product";

export const PRODUCTS: Product[] = productsRaw as Product[];

const CATEGORY_METADATA: Record<
  string,
  { slug: string; image: string; description: string }
> = {
  انگشتر: {
    slug: "انگشتر",
    image: "/images/brand/promo-ring.jpg",
    description: "کلکسیون متنوع انگشترهای طلای ۱۸ عیار با طراحی‌های مدرن و کلاسیک",
  },
  "ست و مجموعه": {
    slug: "ست-و-مجموعه",
    image: "/images/brand/promo-set.jpg",
    description: "ست‌های هماهنگ گردنبند، گوشواره و دستبند طلای ۱۸ عیار مهرآوا",
  },
  گردنبند: {
    slug: "گردنبند",
    image: "/images/products/hermus-tg-0151.jpg",
    description: "گردنبندها و آویزهای ظریف و مجلسی طلای ۱۸ عیار",
  },
  "دستبند و النگو": {
    slug: "دستبند-و-النگو",
    image: "/images/brand/promo-bracelet.jpg",
    description: "دستبندها و النگوهای طلای ۱۸ عیار مناسب استایل روزمره و مجلسی",
  },
  گوشواره: {
    slug: "گوشواره",
    image: "/images/products/hermus-tg-0143.jpg",
    description: "گوشواره‌های طلای ۱۸ عیار در مدل‌های میخی، آویز و حلقه‌ای",
  },
  زنجیر: {
    slug: "زنجیر",
    image: "/images/products/hermus-tg-0162.jpg",
    description: "انواع زنجیرهای طلای ۱۸ عیار با بافت‌های ظریف و مقاوم",
  },
};

export const CATEGORIES: CategoryInfo[] = Object.entries(CATEGORY_METADATA).map(
  ([name, meta]) => ({
    name,
    slug: meta.slug,
    count: PRODUCTS.filter((p) => p.category === name).length,
    image: meta.image,
    description: meta.description,
  })
);

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  const decoded = decodeURIComponent(slug).trim();
  return CATEGORIES.find(
    (c) => c.slug === decoded || c.name === decoded
  );
}

export function getProductBySlug(slug: string): Product | undefined {
  const decoded = decodeURIComponent(slug).toLowerCase().trim();
  return PRODUCTS.find(
    (p) => p.slug === decoded || p.sku.toLowerCase() === decoded
  );
}

export function getProductsByCategory(categoryNameOrSlug: string): Product[] {
  const cat = getCategoryBySlug(categoryNameOrSlug);
  if (!cat) return [];
  return PRODUCTS.filter((p) => p.category === cat.name);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, limit);
}

export function searchProducts(query: string, category?: string): Product[] {
  const q = query.trim().toLowerCase();
  return PRODUCTS.filter((p) => {
    if (category && category !== "all" && p.category !== category && p.categorySlug !== category) {
      return false;
    }
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.caption.toLowerCase().includes(q)
    );
  });
}

export function getHoverImageForProduct(product: Product): string | null {
  const sameCat = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  );
  if (sameCat.length === 0) return null;
  return sameCat[product.id % sameCat.length].image;
}
