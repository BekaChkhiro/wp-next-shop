import { NextRequest, NextResponse } from "next/server";
import {
  getStoreProductsPaginated,
  mapStoreProductToWCProduct,
} from "@/lib/woocommerce/store-api";

// GET /api/search?q=query&limit=10
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q");
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { products: [], total: 0, message: "Search query is required" },
        { status: 400 }
      );
    }

    // Use Store API for search (public, no auth needed)
    const { data: storeProducts, total } = await getStoreProductsPaginated({
      search: query.trim(),
      per_page: limit,
    });

    // Map to WCProduct format for frontend compatibility
    const products = storeProducts.map(mapStoreProductToWCProduct);

    return NextResponse.json({
      products,
      total,
      query: query.trim(),
    });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { code: "error", message: "Failed to search products" },
      { status: 500 }
    );
  }
}
