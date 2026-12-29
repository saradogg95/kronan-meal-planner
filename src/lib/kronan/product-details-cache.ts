import "server-only";

import { getKronanClient } from "./client";

import type { ProductDetail } from "./types";

const CACHE_TTL = 60 * 60 * 1000;
const MAX_CACHE_SIZE = 500;

interface DetailCacheEntry {
  detail: ProductDetail | null;
  expiresAt: number;
}

const detailCache = new Map<string, DetailCacheEntry>();

function getCachedDetail(sku: string) {
  const entry = detailCache.get(sku);

  if (!entry) return undefined;
  if (Date.now() >= entry.expiresAt) {
    detailCache.delete(sku);
    return undefined;
  }

  return entry.detail;
}

function setCachedDetail(
  sku: string,
  detail: ProductDetail | null
) {
  detailCache.delete(sku);
  detailCache.set(sku, {
    detail,
    expiresAt: Date.now() + CACHE_TTL,
  });

  while (detailCache.size > MAX_CACHE_SIZE) {
    const oldest = detailCache.keys().next().value;
    if (oldest === undefined) break;
    detailCache.delete(oldest);
  }
}

export async function getProductDetails(skus: string[]) {
  const uniqueSkus = [...new Set(skus)];
  const result = new Map<string, ProductDetail | null>();
  const missing: string[] = [];

  for (const sku of uniqueSkus) {
    const detail = getCachedDetail(sku);
    if (detail !== undefined) result.set(sku, detail);
    else missing.push(sku);
  }

  if (missing.length === 0) return Object.fromEntries(result);

  const client = getKronanClient();

  for (let index = 0; index < missing.length; index += 100) {
    const batch = missing.slice(index, index + 100);
    const { data, error, response } = await client.POST(
      "/api/v1/products/batch/",
      { body: { skus: batch } }
    );

    if (!response.ok || error || !data) {
      throw new Error(
        `Krónan product details request failed: ${response.status}`
      );
    }

    const requested = new Set(batch);
    for (const product of data.results) {
      if (!requested.has(product.sku)) continue;
      setCachedDetail(product.sku, product);
      result.set(product.sku, product);
    }

    for (const sku of data.missingSkus) {
      if (!requested.has(sku)) continue;
      setCachedDetail(sku, null);
      result.set(sku, null);
    }
  }

  return Object.fromEntries(result);
}
