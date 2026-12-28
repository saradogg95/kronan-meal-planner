
import "server-only";

import { getKronanClient } from "./client";

import type {
  ProductNutrition,
  NutritionBySku,
} from "./models";

const CACHE_TTL = 60 * 60 * 1000;
const MAX_CACHE_SIZE = 500;

interface NutritionCacheEntry {
  nutrition: ProductNutrition | null;
  expiresAt: number;
}

const nutritionCache = new Map<
  string,
  NutritionCacheEntry
>();

function getCachedNutrition(
  sku: string
): ProductNutrition | null | undefined {
  const entry = nutritionCache.get(sku);

  if (!entry) {
    return undefined;
  }

  if (Date.now() >= entry.expiresAt) {
    nutritionCache.delete(sku);
    return undefined;
  }

  return entry.nutrition;
}

function setCachedNutrition(
  sku: string,
  nutrition: ProductNutrition | null
) {
  nutritionCache.delete(sku);

  nutritionCache.set(sku, {
    nutrition,
    expiresAt: Date.now() + CACHE_TTL,
  });

  while (nutritionCache.size > MAX_CACHE_SIZE) {
    const oldestKey =
      nutritionCache.keys().next().value;

    if (oldestKey === undefined) {
      break;
    }

    nutritionCache.delete(oldestKey);
  }
}

export async function getProductNutrition(
  skus: string[]
): Promise<NutritionBySku> {
  const uniqueSkus = [...new Set(skus)];

  const results = new Map<
    string,
    ProductNutrition | null
  >();

  const missingSkus: string[] = [];

  for (const sku of uniqueSkus) {
    const cached = getCachedNutrition(sku);

    if (cached !== undefined) {
      results.set(sku, cached);
    } else {
      missingSkus.push(sku);
    }
  }

  console.log(
    `[Nutrition cache] ${results.size} hits, ` +
    `${missingSkus.length} misses`
  );

  if (missingSkus.length > 0) {
    const client = getKronanClient();

    for (
      let index = 0;
      index < missingSkus.length;
      index += 100
    ) {
      const batch = missingSkus.slice(
        index,
        index + 100
      );

      const { data, error, response } =
        await client.POST(
          "/api/v1/products/batch/",
          {
            body: {
              skus: batch,
            },
          }
        );

      if (!response.ok || error || !data) {
        throw new Error(
          `Krónan nutrition request failed: ${response.status}`
        );
      }

      const requestedSkus = new Set(batch);

      for (const product of data.results) {
        if (!requestedSkus.has(product.sku)) {
          continue;
        }

        const nutrition =
          product.nutrition &&
          Object.keys(product.nutrition).length > 0
            ? product.nutrition
            : null;

        setCachedNutrition(
          product.sku,
          nutrition
        );

        results.set(product.sku, nutrition);
      }

      for (const sku of data.missingSkus) {
        if (!requestedSkus.has(sku)) {
          continue;
        }

        setCachedNutrition(sku, null);
        results.set(sku, null);
      }
    }
  }

  return Object.fromEntries(results);
}
