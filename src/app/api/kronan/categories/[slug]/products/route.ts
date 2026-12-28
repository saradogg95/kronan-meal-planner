import { NextRequest, NextResponse } from "next/server";

import { getKronanClient } from "@/lib/kronan/client";
import { getCachedKeyholeProducts } from "@/lib/kronan/product-cache";
import type { ProductCategoryResult } from "@/lib/kronan/types";

const PAGE_SIZE = 48;
const CACHE_TTL = 5 * 60 * 1000;

interface CategoryNode {
  slug: string;
  name: string;
  children?: readonly CategoryNode[];
}

class CategoryProductsError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

let categoryTreeCache: CacheEntry<readonly CategoryNode[]> | null = null;
let categoryTreeRequest: Promise<readonly CategoryNode[]> | null = null;
const categoryPageCache = new Map<string, CacheEntry<ProductCategoryResult>>();
const categoryPageRequests = new Map<string, Promise<ProductCategoryResult>>();

async function getCategoryTree(): Promise<readonly CategoryNode[]> {
  if (categoryTreeCache && Date.now() < categoryTreeCache.expiresAt) {
    return categoryTreeCache.value;
  }

  if (categoryTreeRequest) return categoryTreeRequest;

  categoryTreeRequest = (async () => {
    const response = await getKronanClient().GET("/api/v1/categories/");

    if (!response.response.ok || response.error || !response.data) {
      throw new CategoryProductsError(
        "Unable to load Krónan categories",
        response.response.ok ? 502 : response.response.status
      );
    }

    const value = response.data as readonly CategoryNode[];
    categoryTreeCache = { value, expiresAt: Date.now() + CACHE_TTL };
    return value;
  })().finally(() => {
    categoryTreeRequest = null;
  });

  return categoryTreeRequest;
}

async function getCategoryPage(
  slug: string,
  page: number
): Promise<ProductCategoryResult> {
  const key = `${slug}:${page}`;
  const cached = categoryPageCache.get(key);
  if (cached && Date.now() < cached.expiresAt) return cached.value;

  const pending = categoryPageRequests.get(key);
  if (pending) return pending;

  const request = (async () => {
    const response = await getKronanClient().GET(
      "/api/v1/categories/{slug}/products/",
      { params: { path: { slug }, query: { page } } }
    );

    if (!response.response.ok || response.error || !response.data) {
      throw new CategoryProductsError(
        "Unable to load products for category",
        response.response.ok ? 502 : response.response.status
      );
    }

    categoryPageCache.set(key, {
      value: response.data,
      expiresAt: Date.now() + CACHE_TTL,
    });
    return response.data;
  })();

  categoryPageRequests.set(key, request);
  try {
    return await request;
  } finally {
    categoryPageRequests.delete(key);
  }
}

function findCategory(
  categories: readonly CategoryNode[],
  slug: string
): CategoryNode | null {
  for (const category of categories) {
    if (category.slug === slug) {
      return category;
    }

    const match = category.children
      ? findCategory(category.children, slug)
      : null;

    if (match) {
      return match;
    }
  }

  return null;
}

function getLeafSlugs(category: CategoryNode): string[] {
  if (!category.children || category.children.length === 0) {
    return [category.slug];
  }

  return category.children.flatMap(getLeafSlugs);
}

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  const { slug } = await params;
  const page = Number(
    request.nextUrl.searchParams.get("page") ?? "1"
  );
  const keyholeOnly =
    request.nextUrl.searchParams.get("keyhole") === "true";

  if (!slug || !Number.isInteger(page) || page < 1) {
    return NextResponse.json(
      { message: "Invalid category or page number" },
      { status: 400 }
    );
  }

  try {
    const category = findCategory(
      await getCategoryTree(),
      slug
    );

    if (!category) {
      throw new CategoryProductsError(
        "Unknown product category",
        404
      );
    }

    if (!keyholeOnly && (!category.children || category.children.length === 0)) {
      const result = await getCategoryPage(slug, page);

      return NextResponse.json(result, {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }

    const products = [] as Array<{
      sku: string;
      name: string;
      thumbnail: string;
      price: number;
      discountedPrice: number;
      discountPercent: number;
      onSale: boolean;
      priceInfo: string | null;
      chargedByWeight?: boolean;
      pricePerKilo: number | null;
      baseComparisonUnit?: string | null;
      temporaryShortage: boolean;
      categoryPath: string | null;
      brand?: string | null;
    }>;

    for (const leafSlug of getLeafSlugs(category)) {
      let leafPage = 1;

      while (true) {
        const result = await getCategoryPage(leafSlug, leafPage);

        products.push(...result.products);

        if (!result.hasNextPage) {
          break;
        }

        leafPage += 1;
      }
    }

    const uniqueProducts = [
      ...new Map(
        products.map((product) => [product.sku, product])
      ).values(),
    ];
    let filteredProducts = uniqueProducts;

    if (keyholeOnly) {
      const keyholeProducts = await getCachedKeyholeProducts();
      const keyholeSkus = new Set(
        keyholeProducts.map((product) => product.sku)
      );

      filteredProducts = uniqueProducts.filter((product) =>
        keyholeSkus.has(product.sku)
      );
    }
    const pageCount = Math.ceil(
      filteredProducts.length / PAGE_SIZE
    );
    const offset = (page - 1) * PAGE_SIZE;

    return NextResponse.json(
      {
        name: category.name,
        count: filteredProducts.length,
        page,
        pageCount,
        hasNextPage: page < pageCount,
        products: filteredProducts.slice(
          offset,
          offset + PAGE_SIZE
        ),
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    if (error instanceof CategoryProductsError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.status }
      );
    }

    return NextResponse.json(
      { message: "Unable to connect to Krónan" },
      { status: 500 }
    );
  }
}
