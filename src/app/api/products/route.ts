import { NextResponse, type NextRequest } from "next/server";
import { getProductsByIds } from "@/server/catalog";

export const dynamic = "force-dynamic";

const MAX_IDS = 100;

/** GET /api/products?ids=1,2,3 — current products (with server prices) for the cart and wishlist. */
export async function GET(req: NextRequest) {
  const ids = [
    ...new Set(
      (req.nextUrl.searchParams.get("ids") ?? "")
        .split(",")
        .map(Number)
        .filter((n) => Number.isSafeInteger(n) && n > 0)
    ),
  ].slice(0, MAX_IDS);

  return NextResponse.json({ products: await getProductsByIds(ids) });
}
