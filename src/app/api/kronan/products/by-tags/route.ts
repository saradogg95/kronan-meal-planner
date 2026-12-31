import { NextRequest, NextResponse } from "next/server";

import { getKronanClient } from "@/lib/kronan/client";
import { mapTaggedProduct } from "@/lib/kronan/mappers";
import type { ExplorerProductPage } from "@/lib/kronan/models";
import type { Product, ProductTagResult } from "@/lib/kronan/types";
import { getUpstreamErrorStatus } from "@/lib/kronan/upstream-errors";

const PAGE_SIZE = 24;
const MAX_TAGS = 2;
const MAX_UPSTREAM_PAGES = 10;

async function fetchTagProducts(slug: string): Promise<Product[]> {
  const client = getKronanClient();
  const products = new Map<string, Product>();

  for (let page = 1; page <= MAX_UPSTREAM_PAGES; page += 1) {
    const { data, error, response } = await client.GET(
      "/api/v1/products/by-tag/{slug}/",
      { params: { path: { slug }, query: { page } } }
    );

    if (!response.ok || error || !data) {
      throw new Error(`Krónan tag request failed: ${response.status}`);
    }

    for (const product of (data as ProductTagResult).results) {
      products.set(product.sku, product);
    }

    if (!data.hasNextPage) return Array.from(products.values());
    if (page === MAX_UPSTREAM_PAGES) {
      throw new Error("Tag collection exceeds the configured page limit.");
    }
  }

  return Array.from(products.values());
}

export async function GET(request: NextRequest) {
  const slugs = Array.from(new Set(
    (request.nextUrl.searchParams.get("slugs") ?? "")
      .split(",")
      .map((slug) => slug.trim())
      .filter(Boolean)
  ));
  const page = Number(request.nextUrl.searchParams.get("page") ?? "1");

  if (slugs.length < 2 || slugs.length > MAX_TAGS || !Number.isInteger(page) || page < 1) {
    return NextResponse.json({ message: "Invalid tag filters or page number" }, { status: 400 });
  }

  try {
    const collections = await Promise.all(slugs.map(fetchTagProducts));
    const otherSkuSets = collections.slice(1).map((products) => new Set(products.map((product) => product.sku)));
    const matchingProducts = collections[0].filter((product) => otherSkuSets.every((skuSet) => skuSet.has(product.sku)));
    const offset = (page - 1) * PAGE_SIZE;
    const pageProducts = matchingProducts.slice(offset, offset + PAGE_SIZE);
    const tags = slugs.map((slug) => ({ slug, name: slug }));

    const result: ExplorerProductPage = {
      count: matchingProducts.length,
      page,
      pageCount: Math.ceil(matchingProducts.length / PAGE_SIZE),
      hasNextPage: offset + PAGE_SIZE < matchingProducts.length,
      products: pageProducts.map((product) => ({
        ...mapTaggedProduct(product, tags[0]),
        tags,
      })),
    };

    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const status = getUpstreamErrorStatus(error) === 429 ? 429 : 502;
    return NextResponse.json(
      { message: status === 429 ? "Too many requests" : "Unable to load products with combined tag filters" },
      { status }
    );
  }
}
