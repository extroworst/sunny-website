import { NextResponse } from "next/server";
import { searchStorefront } from "@/lib/server/catalog";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Public storefront search over the single merged catalog
 * (static catalog + ACTIVE admin-managed products from D1).
 * Used by the site search overlay and the /search results page so they never
 * maintain a separate search-only catalog.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const rawLimit = Number(searchParams.get("limit") ?? 8);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, Math.floor(rawLimit)), 60) : 8;

  if (!q) return NextResponse.json({ products: [] });
  const products = await searchStorefront(q, limit);
  return NextResponse.json({ products });
}