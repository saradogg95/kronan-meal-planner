
import type { Product } from "./types";

export function normalizeSearchText(
  value: string
): string {
  return value
    .toLocaleLowerCase("is-IS")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ð/g, "d")
    .replace(/þ/g, "th")
    .replace(/æ/g, "ae")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function isMeaningfulSearchQuery(
  value: string
): boolean {
  return normalizeSearchText(value).length >= 2;
}

export function filterProducts(
  products: Product[],
  query: string
): Product[] {
  const normalizedQuery =
    normalizeSearchText(query);

  if (!normalizedQuery) {
    return products;
  }

  const terms = normalizedQuery.split(/\s+/);

  return products.filter((product) => {
    const searchableText = normalizeSearchText(
      [
        product.name,
        product.brand,
        product.categoryPath,
      ]
        .filter(Boolean)
        .join(" ")
    );

    return terms.every((term) =>
      searchableText.includes(term)
    );
  });
}
