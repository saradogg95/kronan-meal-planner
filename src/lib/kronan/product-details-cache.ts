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
const pendingDetailRequests = new Map<
  string,
  Promise<ProductDetail | null>
>();

function getCachedDetail(sku: string) {
  const entry = detailCache.get(sku);

  if (!entry) return undefined;
  if (Date.now() >= entry.expiresAt) {
    detailCache.delete(sku);
    return undefined;
  }

  detailCache.delete(sku);
  detailCache.set(sku, entry);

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

async function refreshProductDetails(
  skus: string[]
): Promise<Record<string, ProductDetail | null>> {
  const client = getKronanClient();
  const result = new Map<string, ProductDetail | null>();

  for (let index = 0; index < skus.length; index += 100) {
    const batch = skus.slice(index, index + 100);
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

export async function getProductDetails(skus: string[]) {
  const uniqueSkus = [...new Set(skus)];
  const result = new Map<string, ProductDetail | null>();
  const pending: Array<Promise<ProductDetail | null>> = [];
  const missing: string[] = [];

  for (const sku of uniqueSkus) {
    const detail = getCachedDetail(sku);
    if (detail !== undefined) {
      result.set(sku, detail);
      continue;
    }

    const pendingRequest = pendingDetailRequests.get(sku);
    if (pendingRequest) pending.push(pendingRequest);
    else missing.push(sku);
  }

  if (missing.length > 0) {
    const refresh = refreshProductDetails(missing);

    for (const sku of missing) {
      const pendingRequest = refresh
        .then((details) => details[sku] ?? null)
        .finally(() => {
          if (pendingDetailRequests.get(sku) === pendingRequest) {
            pendingDetailRequests.delete(sku);
          }
        });

      pendingDetailRequests.set(sku, pendingRequest);
      pending.push(pendingRequest);
    }
  }

  if (pending.length > 0) {
    await Promise.all(pending);

    for (const sku of uniqueSkus) {
      if (result.has(sku)) continue;
      const detail = getCachedDetail(sku);
      if (detail !== undefined) result.set(sku, detail);
    }
  }

  return Object.fromEntries(result);
}
