
import { NextRequest, NextResponse } from "next/server";

import {
  getCachedKeyholeProducts,
} from "@/lib/kronan/product-cache";

import { filterProducts } from "@/lib/kronan/search";
import { mapTaggedProduct } from "@/lib/kronan/mappers";
import { PRODUCT_TAGS } from "@/lib/kronan/tags";
import { getUpstreamErrorStatus } from "@/lib/kronan/upstream-errors";

import {
  isProductAvailable,
} from "@/lib/kronan/availability";

import type {
  ExplorerProductPage,
} from "@/lib/kronan/models";

const PAGE_SIZE = 24;

export async function GET(request: NextRequest) {
  const query =
    request.nextUrl.searchParams.get("q")?.trim() ?? "";

  const page = Number(
    request.nextUrl.searchParams.get("page") ?? "1"
  );

  const availableOnly =
    request.nextUrl.searchParams.get("availableOnly") ===
    "true";

  if (query.length > 64) {
    return NextResponse.json(
      {
        message:
          "Search must contain at most 64 characters",
      },
      { status: 400 }
    );
  }

  if (!Number.isInteger(page) || page < 1) {
    return NextResponse.json(
      { message: "Invalid page number" },
      { status: 400 }
    );
  }

  try {
    const allProducts =
      await getCachedKeyholeProducts();

    const matchingProducts = filterProducts(
      allProducts,
      query
    );

    const filteredProducts = availableOnly
      ? matchingProducts.filter(isProductAvailable)
      : matchingProducts;

    const count = filteredProducts.length;
    const pageCount = Math.ceil(count / PAGE_SIZE);
    const offset = (page - 1) * PAGE_SIZE;

    const products = filteredProducts
      .slice(offset, offset + PAGE_SIZE)
      .map((product) =>
        mapTaggedProduct(product, {
          slug: PRODUCT_TAGS.KEYHOLE,
          name: "Skráargatið",
        })
      );

    const result: ExplorerProductPage = {
      count,
      page,
      pageCount,
      hasNextPage: page < pageCount,
      products,
    };

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[Keyhole search]", error);
    const status = getUpstreamErrorStatus(error) === 429 ? 429 : 502;

    return NextResponse.json(
      {
        message: "Unable to load Skráargatið products",
      },
      { status }
    );
  }
}
