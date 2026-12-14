export interface Product {
  id: number;
  sku: string;
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  image: string;
  weightText: string;
  weightMin: number | null;
  weightMax: number | null;
  caption: string;
  isFeatured: boolean;
  isNew: boolean;
}

export interface CategoryInfo {
  name: string;
  slug: string;
  count: number;
  image: string;
  description: string;
}

export interface GoldRatePayload {
  available: boolean;
  rate: number | null;
  priceFormatted: string;
  changePct: number | null;
  changeText: string;
  changeClass: "mgb-change-up" | "mgb-change-down" | "mgb-change-zero";
  changeArrow: "▲" | "▼" | "";
  timeText: string;
  isStale: boolean;
  sourceTime: number | null;
  fetchedAt: number;
  providerName: string;
  attributionText: string;
  attributionUrl: string;
  error?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
