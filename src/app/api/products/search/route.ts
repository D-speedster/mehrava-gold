import { NextResponse, type NextRequest } from "next/server";
import { searchProducts } from "@/server/catalog";

export const dynamic = "force-dynamic";

const MAX_QUERY = 100;
const MAX_LIMIT = 24;

/** GET /api/products/search?q=...&category=...&limit=... */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const q = (params.get("q") ?? "").trim().slice(0, MAX_QUERY);
  if (!q) return NextResponse.json({ products: [] });

  const category = params.get("category") ?? undefined;
  const limit = Math.min(Math.max(Number(params.get("limit")) || 12, 1), MAX_LIMIT);

  return NextResponse.json({ products: await searchProducts(q, category, limit) });
}
