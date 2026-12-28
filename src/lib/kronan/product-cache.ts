
import "server-only";

import { getKronanClient } from "./client";
import { PRODUCT_TAGS } from "./tags";
import type { Product } from "./types";

const CACHE_TTL = 5 * 60 * 1000;
const MAX_PAGES = 10;

interface CacheEntry {
  products: Product[];
  expiresAt: number;
}

let keyholeCache: CacheEntry | null = null;
let pendingRequest: Promise<Product[]> | null = null;

async function fetchKeyholeProducts(): Promise<Product[]> {
  const client = getKronanClient();
  const products = new Map<string, Product>();

  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, error, response } = await client.GET(
      "/api/v1/products/by-tag/{slug}/",
      {
        params: {
          path: {
            slug: PRODUCT_TAGS.KEYHOLE,
          },
          query: { page },
        },
      }
    );

    if (!response.ok || error || !data) {
      throw new Error(
        `Krónan request failed: ${response.status}`
      );
    }

    if (data.pageCount > MAX_PAGES) {
      throw new Error(
        "Keyhole collection exceeds the configured page limit."
      );
    }

    for (const product of data.results) {
      products.set(product.sku, product);
    }

    if (!data.hasNextPage) {
      return Array.from(products.values());
    }
  }

  throw new Error(
    "Unable to retrieve the complete Keyhole collection."
  );
}

export async function getCachedKeyholeProducts():
  Promise<Product[]> {
  if (
    keyholeCache &&
    Date.now() < keyholeCache.expiresAt
  ) {
    console.log("[Keyhole cache] HIT");

    return keyholeCache.products;
  }

  if (pendingRequest) {
    console.log("[Keyhole cache] WAIT");

    return pendingRequest;
  }

  console.log("[Keyhole cache] MISS");

  pendingRequest = fetchKeyholeProducts()
    .then((products) => {
      keyholeCache = {
        products,
        expiresAt: Date.now() + CACHE_TTL,
      };

      console.log(
        `[Keyhole cache] Stored ${products.length} products`
      );

      return products;
    })
    .finally(() => {
      pendingRequest = null;
    });

  return pendingRequest;
}
