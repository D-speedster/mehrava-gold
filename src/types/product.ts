/** Price parts, shown only when the store enables «showPriceDetail». Toman. */
export interface PriceBreakdown {
  goldValue: number;
  wage: number;
  profit: number;
}

/**
 * Product price, always calculated on the server (toman).
 * - exact:    product has an exact weight (or a fixed price)
 * - estimate: only an approximate weight range is known
 * - inquiry:  no valid rate or weight — customer must ask
 */
export type ProductPrice =
  | { kind: "exact"; amount: number; breakdown: PriceBreakdown | null }
  | { kind: "estimate"; min: number; max: number; breakdown: PriceBreakdown | null }
  | { kind: "inquiry" };

export interface Product {
  id: number;
  sku: string;
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  image: string;
  hoverImage: string | null;
  weightText: string;
  weightMin: number | null;
  weightMax: number | null;
  caption: string;
  isFeatured: boolean;
  isNew: boolean;
  price: ProductPrice;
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
