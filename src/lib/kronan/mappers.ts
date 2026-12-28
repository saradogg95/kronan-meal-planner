
import type {
  Product,
  ProductSearchHit,
  ProductSearchResult,
  ProductCategoryResult,
  ProductTag,
  ProductTagResult,
} from "./types";

import type {
  ExplorerProduct,
  ExplorerProductPage,
} from "./models";

export function mapSearchProduct(
  product: ProductSearchHit
): ExplorerProduct {
  return {
    sku: product.sku,
    name: product.name,
    thumbnail: product.thumbnail,

    price: product.price,
    discountedPrice:
      product.detail?.discountedPrice ?? product.price,
    discountPercent:
      product.detail?.discountPercent ?? 0,
    onSale: product.detail?.onSale ?? false,

    priceInfo: product.priceInfo,
    chargedByWeight: product.chargedByWeight,
    pricePerKilo: product.pricePerKilo,
    baseComparisonUnit: product.baseComparisonUnit,

    temporaryShortage: product.temporaryShortage,

    categoryPath: null,
    brand: null,

    tags: product.detail?.tags ?? [],
  };
}

export function mapTaggedProduct(
  product: Product,
  tag: ProductTag
): ExplorerProduct {
  return {
    sku: product.sku,
    name: product.name,
    thumbnail: product.thumbnail ?? null,

    price: product.price,
    discountedPrice: product.discountedPrice,
    discountPercent: product.discountPercent,
    onSale: product.onSale,

    priceInfo: product.priceInfo ?? null,
    chargedByWeight: product.chargedByWeight ?? false,
    pricePerKilo: product.pricePerKilo ?? null,
    baseComparisonUnit:
      product.baseComparisonUnit ?? null,

    temporaryShortage: product.temporaryShortage,

    categoryPath: product.categoryPath ?? null,
    brand: product.brand ?? null,

    tags: [tag],
  };
}

export function mapSearchResult(
  result: ProductSearchResult
): ExplorerProductPage {
  return {
    count: result.count,
    page: result.page,
    pageCount: result.pageCount,
    hasNextPage: result.hasNextPage,
    products: result.hits.map(mapSearchProduct),
  };
}

export function mapTagResult(
  result: ProductTagResult,
  tag: ProductTag
): ExplorerProductPage {
  return {
    count: result.count,
    page: result.page,
    pageCount: result.pageCount,
    hasNextPage: result.hasNextPage,
    products: result.results.map((product) =>
      mapTaggedProduct(product, tag)
    ),
  };
}

export function mapCategoryResult(
  result: ProductCategoryResult
): ExplorerProductPage {
  return {
    count: result.count,
    page: result.page,
    pageCount: result.pageCount,
    hasNextPage: result.hasNextPage,
    products: result.products.map((product) => ({
      sku: product.sku,
      name: product.name,
      thumbnail: product.thumbnail ?? null,

      price: product.price,
      discountedPrice: product.discountedPrice,
      discountPercent: product.discountPercent,
      onSale: product.onSale,

      priceInfo: product.priceInfo,
      chargedByWeight: product.chargedByWeight ?? false,
      pricePerKilo: product.pricePerKilo,
      baseComparisonUnit:
        product.baseComparisonUnit ?? null,

      temporaryShortage: product.temporaryShortage,

      categoryPath: product.categoryPath,
      brand: product.brand ?? null,
      tags: [],
    })),
  };
}
