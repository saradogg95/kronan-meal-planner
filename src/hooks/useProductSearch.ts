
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

interface SearchState {
  key: string;
  data: ExplorerProductPage | null;
  error: string | null;
}

export function useProductSearch(
  query: string,
  page = 1,
  tag: ProductTag | null = null,
  availableOnly = true,
  categorySlug: string | null = null
) {
  const searchTerm = query.trim();

  const tagSlug = tag?.slug ?? null;
  const tagName = tag?.name ?? null;

  const isKeyhole =
    tagSlug === PRODUCT_TAGS.KEYHOLE;

  const effectiveQuery =
    categorySlug || (tagSlug && !isKeyhole)
      ? ""
      : searchTerm;

  const serverAvailabilityFilter =
    isKeyhole && availableOnly;

  const searchKey = JSON.stringify([
    effectiveQuery,
    page,
    tagSlug,
    tagName,
    categorySlug,
    serverAvailabilityFilter,
  ]);

  const isValid =
    effectiveQuery.length <= 64 &&
    (
      tagSlug !== null ||
      categorySlug !== null ||
      effectiveQuery.length >= 2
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
    tagSlug,
    tagName,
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
