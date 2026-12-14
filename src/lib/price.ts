/** Display helpers for server-calculated product prices. No price math happens here. */
import { formatTomanFa } from "./persian";
import type { ProductPrice } from "@/types/product";

/** Lowest price the customer may pay (exact amount or the low end of an estimate), or null. */
export function priceFrom(price: ProductPrice): number | null {
  if (price.kind === "exact") return price.amount;
  if (price.kind === "estimate") return price.min;
  return null;
}

/** "۱۲٬۰۰۰٬۰۰۰ تومان" or "X الی Y" for an estimate range; null when the price is on inquiry. */
export function formatPrice(price: ProductPrice): string | null {
  if (price.kind === "exact") return formatTomanFa(price.amount);
  if (price.kind === "estimate") {
    return price.min === price.max
      ? formatTomanFa(price.min)
      : `${formatTomanFa(price.min)} الی ${formatTomanFa(price.max)}`;
  }
  return null;
}

/** Short card label: exact amount, "حدودی …" for an estimate, or null on inquiry. */
export function formatPriceShort(price: ProductPrice): string | null {
  if (price.kind === "exact") return formatTomanFa(price.amount);
  if (price.kind === "estimate") return `حدودی ${formatTomanFa(price.min)}`;
  return null;
}
