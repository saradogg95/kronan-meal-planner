
"use client";

import { useEffect, useState } from "react";

import type {
  ProductSearchResult,
  ProductCategoryResult,
  ProductTag,
  ProductTagResult,
} from "@/lib/kronan/types";

import type {
  ExplorerProductPage,
} from "@/lib/kronan/models";

import {
  mapSearchResult,
  mapTagResult,
  mapCategoryResult,
} from "@/lib/kronan/mappers";

import {
  PRODUCT_TAGS,
} from "@/lib/kronan/tags";

import {
  isMeaningfulSearchQuery,
} from "@/lib/kronan/search";

interface SearchState {
  key: string;
  data: ExplorerProductPage | null;
  error: string | null;
}

export function useProductSearch(
  query: string,
  page = 1,
  tags: ProductTag[] = [],
  availableOnly = true,
  categorySlug: string | null = null
) {
  const searchTerm = query.trim();

  const tagSlug = tags[0]?.slug ?? null;
  const tagName = tags[0]?.name ?? null;
  const tagSlugs = tags.map((tag) => tag.slug);
  const tagSlugsKey = tagSlugs.join("|");
  const hasMultipleTags = tags.length > 1;

  const isKeyhole =
    tags.some((tag) => tag.slug === PRODUCT_TAGS.KEYHOLE);

  const effectiveQuery =
    categorySlug || (tags.length > 0 && (!isKeyhole || hasMultipleTags))
      ? ""
      : searchTerm;

  const serverAvailabilityFilter =
    isKeyhole && availableOnly;

  const searchKey = JSON.stringify([
    effectiveQuery,
    page,
    tagSlugsKey,
    categorySlug,
    serverAvailabilityFilter,
  ]);

  const isValid =
    effectiveQuery.length <= 64 &&
    (
      tags.length > 0 ||
      categorySlug !== null ||
      isMeaningfulSearchQuery(effectiveQuery)
    );

  const [result, setResult] =
    useState<SearchState | null>(null);

  useEffect(() => {
    if (!isValid) {
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          page: String(page),
        });

        let url: string;

        if (categorySlug) {
          if (isKeyhole) {
            params.set("keyhole", "true");
          }

          url =
            `/api/kronan/categories/${encodeURIComponent(categorySlug)}/products?${params}`;
        } else if (hasMultipleTags) {
          params.set("slugs", tagSlugsKey.replaceAll("|", ","));
          url = `/api/kronan/products/by-tags?${params}`;
        } else if (isKeyhole) {
          params.set("q", effectiveQuery);

          params.set(
            "availableOnly",
            String(serverAvailabilityFilter)
          );

          url =
            `/api/kronan/products/keyhole?${params}`;
        } else if (tagSlug) {
          url =
            `/api/kronan/products/by-tag/${encodeURIComponent(tagSlug)}?${params}`;
        } else {
          params.set("q", effectiveQuery);

          url =
            `/api/kronan/products/search?${params}`;
        }

        const response = await fetch(url, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (response.status === 429) {
          throw new Error(
            "Of margar beiðnir. Reyndu aftur eftir smástund."
          );
        }

        if (!response.ok) {
          throw new Error(
            "Ekki tókst að sækja vörur."
          );
        }

        let data: ExplorerProductPage;

        if (categorySlug) {
          const raw: ProductCategoryResult =
            await response.json();

          data = mapCategoryResult(raw);

          if (isKeyhole) {
            data = {
              ...data,
              products: data.products.map((product) => ({
                ...product,
                tags: [
                  {
                    slug: PRODUCT_TAGS.KEYHOLE,
                    name: "Skráargatið",
                  },
                ],
              })),
            };
          }
        } else if (hasMultipleTags) {
          const combinedData = await response.json() as ExplorerProductPage;
          data = {
            ...combinedData,
            products: combinedData.products.map((product) => ({
              ...product,
              tags,
            })),
          };
        } else if (isKeyhole) {
          data = await response.json();
        } else if (tagSlug) {
          const raw: ProductTagResult =
            await response.json();

          data = mapTagResult(raw, {
            slug: tagSlug,
            name: tagName ?? tagSlug,
          });
        } else {
          const raw: ProductSearchResult =
            await response.json();

          data = mapSearchResult(raw);
        }

        if (!controller.signal.aborted) {
          setResult({
            key: searchKey,
            data,
            error: null,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: searchKey,
            data: null,
            error:
              error instanceof Error &&
              error.message.startsWith(
                "Of margar beiðnir"
              )
                ? error.message
                : "Ekki tókst að sækja vörur.",
          });
        }
      }
    }, effectiveQuery ? 500 : 0);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [
    effectiveQuery,
    page,
    searchKey,
    isValid,
    isKeyhole,
    hasMultipleTags,
    tagSlug,
    tagName,
    tagSlugsKey,
    tags,
    serverAvailabilityFilter,
    categorySlug,
  ]);

  const currentResult =
    isValid && result?.key === searchKey
      ? result
      : null;

  return {
    data: currentResult?.data ?? null,

    loading:
      isValid && currentResult === null,

    error:
      searchTerm.length > 64
        ? "Leitarorð má að hámarki vera 64 stafir."
        : currentResult?.error ?? null,
  };
}
