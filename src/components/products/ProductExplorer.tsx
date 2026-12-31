
"use client";

import { useEffect, useMemo, useState } from "react";

import ProductCard from "./ProductCard";
import CategoryBrowser from "./CategoryBrowser";
import ProductDetailDialog from "./ProductDetailDialog";
import Toggle from "@/components/ui/Toggle";
import { formatNutrient, formatPrice } from "@/lib/formatters";

import { useProductSearch } from "@/hooks/useProductSearch";
import { useProductCategories } from "@/hooks/useProductCategories";
import { useProductNutrition } from "@/hooks/useProductNutrition";
import { useProductDetails } from "@/hooks/useProductDetails";

import { PRODUCT_TAGS } from "@/lib/kronan/tags";

import {
  isProductAvailable,
} from "@/lib/kronan/availability";

import type {
  ProductCategory,
  ProductTag,
} from "@/lib/kronan/types";

import {
  COMMON_INGREDIENT_EXCLUSIONS,
  findExcludedIngredient,
  filterProductsByIngredients,
} from "@/lib/kronan/ingredient-filter";
import { hasNutritionInformation, normalizeNutrition } from "@/lib/kronan/nutrition";

const KEYHOLE_TAG: ProductTag = {
  slug: PRODUCT_TAGS.KEYHOLE,
  name: "Skráargatið",
};
const LOW_PRICE_TAG: ProductTag = {
  slug: PRODUCT_TAGS.LOW_PRICE,
  name: "Ódýrt",
};
const PRODUCT_TAG_LABELS: Record<string, string> = {
  [PRODUCT_TAGS.KEYHOLE]: "Skráargatið",
  [PRODUCT_TAGS.LOW_PRICE]: "Ódýrt",
  [PRODUCT_TAGS.HEALTH_CART]: "Heillakarfan",
  [PRODUCT_TAGS.ORGANIC]: "Lífrænt",
  [PRODUCT_TAGS.ICELANDIC]: "Íslenskt",
  [PRODUCT_TAGS.VEGAN]: "Vegan",
  [PRODUCT_TAGS.GLUTEN_FREE]: "Glútenlaust",
  [PRODUCT_TAGS.LACTOSE_FREE]: "Laktósafrítt",
  [PRODUCT_TAGS.FROZEN]: "Frystivara",
  [PRODUCT_TAGS.FAIRTRADE]: "Fairtrade",
  [PRODUCT_TAGS.NEW]: "Nýtt",
  [PRODUCT_TAGS.SEASONAL]: "Árstíðabundið",
};
const QUICK_PRODUCT_TAGS: ProductTag[] = [
  { slug: PRODUCT_TAGS.ICELANDIC, name: "Íslenskt" },
  { slug: PRODUCT_TAGS.ORGANIC, name: "Lífrænt" },
  { slug: PRODUCT_TAGS.VEGAN, name: "Vegan" },
  { slug: PRODUCT_TAGS.GLUTEN_FREE, name: "Glútenlaust" },
  { slug: PRODUCT_TAGS.LACTOSE_FREE, name: "Laktósafrítt" },
  { slug: PRODUCT_TAGS.FROZEN, name: "Frystivara" },
];
const QUICK_PRODUCT_TAG_SLUGS = new Set(QUICK_PRODUCT_TAGS.map((tag) => tag.slug));

const suggestedSearches = [
  "Kjúklingur",
  "Hafrar",
  "Skyr",
  "Brokkolí",
  "Kínóa",
];
const EXCLUDED_INGREDIENTS_STORAGE_KEY = "maltidaplan.excluded-ingredients";

type ProductSort =
  | "relevance"
  | "name"
  | "price-low"
  | "price-high"
  | "discount-high"
  | "unit-price-low"
  | "protein-high"
  | "fiber-high"
  | "energy-low"
  | "sugar-low";

function findCategoryName(
  categories: ProductCategory[] | null,
  slug: string | null
) {
  if (!categories || !slug) {
    return null;
  }

  for (const category of categories) {
    if (category.slug === slug) {
      return category.name;
    }

    for (const child of category.children) {
      if (child.slug === slug) {
        return `${category.name} / ${child.name}`;
      }

      for (const leaf of child.children) {
        if (leaf.slug === slug) {
          return `${category.name} / ${child.name} / ${leaf.name}`;
        }
      }
    }
  }

  return null;
}

export default function ProductExplorer() {
  const [query, setQuery] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("q") ?? "";
  });
  const [page, setPage] = useState(() => {
    if (typeof window === "undefined") return 1;
    const value = Number(new URLSearchParams(window.location.search).get("page") ?? "1");
    return Number.isInteger(value) && value > 0 ? value : 1;
  });

  const [availableOnly, setAvailableOnly] =
    useState(() => {
      if (typeof window === "undefined") return true;
      return new URLSearchParams(window.location.search).get("available") !== "all";
    });

  const [selectedTags, setSelectedTags] =
    useState<ProductTag[]>(() => {
      if (typeof window === "undefined") return [];
      const params = new URLSearchParams(window.location.search);
      const slugs = (params.get("tags") ?? params.get("tag") ?? "")
        .split(",")
        .map((slug) => slug.trim())
        .filter(Boolean);
      return slugs.map((slug) => slug === PRODUCT_TAGS.KEYHOLE
        ? KEYHOLE_TAG
        : { slug, name: PRODUCT_TAG_LABELS[slug] ?? slug });
    });

  const [selectedCategorySlug, setSelectedCategorySlug] =
    useState<string | null>(() => {
      if (typeof window === "undefined") return null;
      return new URLSearchParams(window.location.search).get("category");
    });
  const [excludedIngredients, setExcludedIngredients] =
    useState<string[]>([]);
  const [ingredientInput, setIngredientInput] = useState("");
  const [ingredientInfoOnly, setIngredientInfoOnly] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("ingredients") === "available";
  });
  const [nutritionInfoOnly, setNutritionInfoOnly] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("nutrition") === "available";
  });
  const [onSaleOnly, setOnSaleOnly] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("sale") === "1";
  });
  const [minPrice, setMinPrice] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("minPrice") ?? "";
  });
  const [maxPrice, setMaxPrice] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("maxPrice") ?? "";
  });
  const [selectedBrand, setSelectedBrand] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("brand") ?? "";
  });
  const [productSort, setProductSort] = useState<ProductSort>(() => {
    if (typeof window === "undefined") return "relevance";
    const value = new URLSearchParams(window.location.search).get("sort");
    const validValues: ProductSort[] = [
      "relevance", "name", "price-low", "price-high", "discount-high",
      "unit-price-low", "protein-high", "fiber-high", "energy-low", "sugar-low",
    ];
    return value && validValues.includes(value as ProductSort)
      ? value as ProductSort
      : "relevance";
  });
  const [selectedProduct, setSelectedProduct] =
    useState<import("@/lib/kronan/models").ExplorerProduct | null>(null);
  const [comparisonProducts, setComparisonProducts] =
    useState<import("@/lib/kronan/models").ExplorerProduct[]>([]);
  const { details: comparisonDetails, loading: comparisonDetailsLoading } = useProductDetails(
    comparisonProducts.map((product) => product.sku)
  );
  const [availableTags, setAvailableTags] = useState<ProductTag[]>([]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const saved = window.localStorage.getItem(EXCLUDED_INGREDIENTS_STORAGE_KEY);
      if (!saved) return;
      try {
        setExcludedIngredients(JSON.parse(saved) as string[]);
      } catch {
        window.localStorage.removeItem(EXCLUDED_INGREDIENTS_STORAGE_KEY);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/kronan/products/tags", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const tags = await response.json() as ProductTag[];
        if (!controller.signal.aborted) setAvailableTags(tags);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      EXCLUDED_INGREDIENTS_STORAGE_KEY,
      JSON.stringify(excludedIngredients)
    );
  }, [excludedIngredients]);

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useProductCategories();

  const selectedCategoryName = findCategoryName(
    categories,
    selectedCategorySlug
  );

  const isKeyhole = selectedTags.some((tag) => tag.slug === PRODUCT_TAGS.KEYHOLE);
  const isLowPrice = selectedTags.some((tag) => tag.slug === PRODUCT_TAGS.LOW_PRICE);

  const { data, loading, error } = useProductSearch(
    query,
    page,
    selectedTags,
    availableOnly,
    selectedCategorySlug
  );

  const allProducts = data?.products ?? [];

  const availableProducts = availableOnly
    ? allProducts.filter(isProductAvailable)
    : allProducts;

  const availabilityHiddenCount =
    allProducts.length - availableProducts.length;

  const {
    details,
    loading: detailsLoading,
    error: detailsError,
  } = useProductDetails(
    excludedIngredients.length > 0 || ingredientInfoOnly
      ? availableProducts.map((product) => product.sku)
      : []
  );

  const products = filterProductsByIngredients(
    availableProducts,
    Object.fromEntries(
      Object.entries(details).map(([sku, detail]) => [
        sku,
        detail?.description ?? null,
      ])
    ),
    excludedIngredients
  );

  const ingredientHiddenCount =
    availableProducts.length - products.length;
  const ingredientInfoMissingCount = products.filter((product) => !details[product.sku]?.description?.trim()).length;

  const priceAndBrandFilteredProducts = products.filter((product) => {
    const price = product.onSale ? product.discountedPrice : product.price;
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;
    return (min === null || price >= min)
      && (max === null || price <= max)
      && (!selectedBrand || product.brand === selectedBrand)
      && (!ingredientInfoOnly || Boolean(details[product.sku]?.description?.trim()));
  });
  const saleFilteredProducts = priceAndBrandFilteredProducts.filter((product) =>
    !onSaleOnly || product.onSale
  );

  const {
    nutrition,
    loading: nutritionLoading,
    error: nutritionError,
  } = useProductNutrition(
    Array.from(new Set([
      ...saleFilteredProducts.map((product) => product.sku),
      ...comparisonProducts.map((product) => product.sku),
    ]))
  );

  const filteredProducts = saleFilteredProducts.filter((product) =>
    !nutritionInfoOnly || hasNutritionInformation(nutrition[product.sku])
  );
  const priceHiddenCount = products.length - priceAndBrandFilteredProducts.length;
  const saleHiddenCount = priceAndBrandFilteredProducts.length - saleFilteredProducts.length;
  const nutritionInfoMissingCount = saleFilteredProducts.length - filteredProducts.length;

  const visibleProducts = useMemo(() => {
    if (productSort === "relevance") return filteredProducts;

    return [...filteredProducts].sort((a, b) => {
      if (productSort === "name") return a.name.localeCompare(b.name, "is");

      if (productSort === "price-low" || productSort === "price-high") {
        const aPrice = a.onSale ? a.discountedPrice : a.price;
        const bPrice = b.onSale ? b.discountedPrice : b.price;
        return productSort === "price-low" ? aPrice - bPrice : bPrice - aPrice;
      }

      if (productSort === "discount-high") {
        return (b.discountPercent ?? 0) - (a.discountPercent ?? 0);
      }

      const aUnitPrice = a.pricePerKilo ?? Number.POSITIVE_INFINITY;
      const bUnitPrice = b.pricePerKilo ?? Number.POSITIVE_INFINITY;
      return aUnitPrice - bUnitPrice;
    });
  }, [filteredProducts, productSort]);

  function toggleComparison(product: import("@/lib/kronan/models").ExplorerProduct) {
    setComparisonProducts((current) => {
      if (current.some((item) => item.sku === product.sku)) {
        return current.filter((item) => item.sku !== product.sku);
      }
      if (current.length >= 3) return current;
      return [...current, product];
    });
  }

  const sortedProducts = useMemo(() => {
    if (["relevance", "name", "price-low", "price-high", "discount-high", "unit-price-low"].includes(productSort)) {
      return visibleProducts;
    }

    return [...visibleProducts].sort((a, b) => {
      const aNutrition = normalizeNutrition(nutrition[a.sku]);
      const bNutrition = normalizeNutrition(nutrition[b.sku]);
      const nutrient = productSort === "protein-high"
        ? "protein"
        : productSort === "fiber-high"
          ? "dietaryFiber"
          : productSort === "energy-low"
            ? "energyKcal"
            : "sugars";
      const aValue = aNutrition?.[nutrient] ?? null;
      const bValue = bNutrition?.[nutrient] ?? null;

      if (aValue === null && bValue === null) return 0;
      if (aValue === null) return 1;
      if (bValue === null) return -1;
      return productSort.endsWith("-high") ? bValue - aValue : aValue - bValue;
    });
  }, [nutrition, productSort, visibleProducts]);

  const hasActiveSearch =
    selectedTags.length > 0 ||
    selectedCategorySlug !== null ||
    query.trim().length >= 2;

  function handleSearch(value: string) {
    setQuery(value);
    setPage(1);
    updateFilterUrl(value, selectedTags, selectedCategorySlug, availableOnly);
  }

  function handleTagToggle(tag: ProductTag) {
    const nextTags = selectedTags.some((selectedTag) => selectedTag.slug === tag.slug)
      ? selectedTags.filter((selectedTag) => selectedTag.slug !== tag.slug)
      : [...selectedTags, tag];
    setSelectedTags(nextTags);
    setPage(1);
    updateFilterUrl(query, nextTags, selectedCategorySlug, availableOnly);
  }

  function handleCategoryChange(slug: string | null) {
    setSelectedCategorySlug(slug || null);
    setQuery("");
    setPage(1);
    const nextTags = slug
      ? selectedTags.filter((tag) => tag.slug === PRODUCT_TAGS.KEYHOLE)
      : selectedTags;
    setSelectedTags(nextTags);
    updateFilterUrl("", nextTags, slug || null, availableOnly);
  }

  function handleAvailabilityChange(
    checked: boolean
  ) {
    setAvailableOnly(checked);
    updateFilterUrl(query, selectedTags, selectedCategorySlug, checked);

    if (isKeyhole) {
      setPage(1);
    }
  }

  function updateFilterUrl(
    nextQuery: string,
    nextTags: ProductTag[],
    nextCategory: string | null,
    nextAvailableOnly: boolean,
    nextPage = 1,
    overrides: Partial<{
      minPrice: string;
      maxPrice: string;
      selectedBrand: string;
      ingredientInfoOnly: boolean;
      nutritionInfoOnly: boolean;
      onSaleOnly: boolean;
      productSort: ProductSort;
    }> = {}
  ) {
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextTags.length === 1) params.set("tag", nextTags[0].slug);
    if (nextTags.length > 1) params.set("tags", nextTags.map((tag) => tag.slug).join(","));
    if (nextCategory) params.set("category", nextCategory);
    if (!nextAvailableOnly) params.set("available", "all");
    const nextMinPrice = overrides.minPrice ?? minPrice;
    const nextMaxPrice = overrides.maxPrice ?? maxPrice;
    const nextBrand = overrides.selectedBrand ?? selectedBrand;
    const nextIngredientInfoOnly = overrides.ingredientInfoOnly ?? ingredientInfoOnly;
    const nextNutritionInfoOnly = overrides.nutritionInfoOnly ?? nutritionInfoOnly;
    const nextOnSaleOnly = overrides.onSaleOnly ?? onSaleOnly;
    const nextSort = overrides.productSort ?? productSort;
    if (nextMinPrice) params.set("minPrice", nextMinPrice);
    if (nextMaxPrice) params.set("maxPrice", nextMaxPrice);
    if (nextBrand) params.set("brand", nextBrand);
    if (nextIngredientInfoOnly) params.set("ingredients", "available");
    if (nextNutritionInfoOnly) params.set("nutrition", "available");
    if (nextOnSaleOnly) params.set("sale", "1");
    if (nextSort !== "relevance") params.set("sort", nextSort);
    if (nextPage > 1) params.set("page", String(nextPage));
    const queryString = params.toString();
    window.history.replaceState(null, "", queryString ? `/products?${queryString}` : "/products");
  }

  function changePage(nextPage: number) {
    const safePage = Math.max(1, nextPage);
    setPage(safePage);
    updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, safePage);
  }

  function clearProductFilters() {
    setQuery("");
    setSelectedTags([]);
    setSelectedCategorySlug(null);
    setAvailableOnly(true);
    setMinPrice("");
    setMaxPrice("");
    setSelectedBrand("");
    setIngredientInfoOnly(false);
    setNutritionInfoOnly(false);
    setOnSaleOnly(false);
    setProductSort("relevance");
    setPage(1);
    updateFilterUrl("", [], null, true, 1, {
      minPrice: "",
      maxPrice: "",
      selectedBrand: "",
      ingredientInfoOnly: false,
      nutritionInfoOnly: false,
      onSaleOnly: false,
      productSort: "relevance",
    });
  }

  function addExcludedIngredient(value: string) {
    const ingredient = value.trim();
    if (!ingredient) return;

    setExcludedIngredients((current) =>
      current.some(
        (item) => item.toLocaleLowerCase("is-IS") ===
          ingredient.toLocaleLowerCase("is-IS")
      )
        ? current
        : [...current, ingredient]
    );
    setIngredientInput("");
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">
          Vöruleit
        </h2>

        <p className="mt-1 text-sm text-secondary">
          Finndu hráefni fyrir næstu máltíð.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <CategoryBrowser
            categories={categories}
            selectedCategorySlug={selectedCategorySlug}
            loading={categoriesLoading}
            error={categoriesError}
            onSelect={handleCategoryChange}
            keyholeSelected={isKeyhole && selectedCategorySlug === null}
            onSelectKeyhole={() => {
              handleCategoryChange(null);
              handleTagToggle(KEYHOLE_TAG);
            }}
          />
        </aside>

        <div className="min-w-0 space-y-6">

      <div className="relative">
        <input
          type="search"
          value={query}
          maxLength={64}
          onChange={(event) =>
            handleSearch(event.target.value)
          }
          disabled={selectedCategorySlug !== null}
          placeholder={
            isKeyhole
              ? "Leita að vörum með Skráargatinu..."
              : "Leita að hráefni..."
          }
          aria-label="Leita að vörum"
          className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => handleSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-secondary hover:text-foreground"
            aria-label="Hreinsa vöruleit"
          >
            Hreinsa
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={
              selectedTags.length === 0 &&
              selectedCategorySlug === null
            }
            onClick={clearProductFilters}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              selectedTags.length === 0 &&
              selectedCategorySlug === null
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-surface text-secondary hover:bg-surface-hover"
            }`}
          >
            Vöruleit
          </button>

          <button
            type="button"
            aria-pressed={isKeyhole}
            onClick={() =>
              handleTagToggle(KEYHOLE_TAG)
            }
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              isKeyhole
                ? "border-accent-border bg-accent-surface text-accent-foreground"
                : "border-border bg-surface text-secondary hover:border-accent-border hover:bg-accent-surface"
            }`}
          >
            Skráargatið
          </button>

          <button
            type="button"
            aria-pressed={isLowPrice}
            onClick={() => handleTagToggle(LOW_PRICE_TAG)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              isLowPrice
                ? "border-accent-border bg-accent-surface text-accent-foreground"
                : "border-border bg-surface text-secondary hover:border-accent-border hover:bg-accent-surface"
            }`}
          >
            Ódýrt
          </button>

          {QUICK_PRODUCT_TAGS.map((tag) => {
            const selected = selectedTags.some((selectedTag) => selectedTag.slug === tag.slug);
            return (
              <button
                key={tag.slug}
                type="button"
                aria-pressed={selected}
                onClick={() => handleTagToggle(tag)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                  selected
                    ? "border-accent-border bg-accent-surface text-accent-foreground"
                    : "border-border bg-surface text-secondary hover:border-accent-border hover:bg-accent-surface"
                }`}
              >
                {tag.name}
              </button>
            );
          })}
        </div>

        <Toggle
          label="Aðeins vörur á lager"
          checked={availableOnly}
          onChange={handleAvailabilityChange}
        />
        {(query || selectedTags.length > 0 || selectedCategorySlug || !availableOnly || ingredientInfoOnly || nutritionInfoOnly || onSaleOnly) && (
          <button
            type="button"
            onClick={clearProductFilters}
            className="text-xs font-medium text-accent-foreground hover:underline"
          >
            Hreinsa síur
          </button>
        )}
      </div>

      {(query.trim() || selectedTags.length > 0 || selectedCategorySlug || !availableOnly || minPrice || maxPrice || selectedBrand || ingredientInfoOnly || nutritionInfoOnly || onSaleOnly) && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Virkar síur">
          <span className="text-xs font-medium text-muted">Virkar síur:</span>
          {query.trim() && (
            <button type="button" onClick={() => handleSearch("")} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:text-foreground">
              Leit: {query.trim()} ×
            </button>
          )}
          {selectedTags.map((tag) => (
            <button key={tag.slug} type="button" onClick={() => handleTagToggle(tag)} className="rounded-full border border-accent-border bg-accent-surface px-3 py-1.5 text-xs text-accent-foreground">
              {tag.name} ×
            </button>
          ))}
          {selectedCategorySlug && (
            <button type="button" onClick={() => handleCategoryChange(null)} className="rounded-full border border-accent-border bg-accent-surface px-3 py-1.5 text-xs text-accent-foreground">
              {selectedCategoryName ?? selectedCategorySlug} ×
            </button>
          )}
          {!availableOnly && (
            <button type="button" onClick={() => handleAvailabilityChange(true)} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:text-foreground">
              Sýna uppseldar vörur ×
            </button>
          )}
          {selectedBrand && (
            <button type="button" onClick={() => {
              setSelectedBrand("");
              setPage(1);
              updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { selectedBrand: "" });
            }} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:text-foreground">
              Vörumerki: {selectedBrand} ×
            </button>
          )}
          {minPrice && (
            <button type="button" onClick={() => {
              setMinPrice("");
              setPage(1);
              updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { minPrice: "" });
            }} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:text-foreground">
              Lágmarksverð: {minPrice} kr. ×
            </button>
          )}
          {maxPrice && (
            <button type="button" onClick={() => {
              setMaxPrice("");
              setPage(1);
              updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { maxPrice: "" });
            }} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:text-foreground">
              Hámarksverð: {maxPrice} kr. ×
            </button>
          )}
          {ingredientInfoOnly && (
            <button type="button" onClick={() => {
              setIngredientInfoOnly(false);
              setPage(1);
              updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { ingredientInfoOnly: false });
            }} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:text-foreground">
              Innihaldsupplýsingar tiltækar ×
            </button>
          )}
          {nutritionInfoOnly && (
            <button type="button" onClick={() => {
              setNutritionInfoOnly(false);
              setPage(1);
              updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { nutritionInfoOnly: false });
            }} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:text-foreground">
              Næringarupplýsingar tiltækar ×
            </button>
          )}
          {onSaleOnly && (
            <button type="button" onClick={() => {
              setOnSaleOnly(false);
              setPage(1);
              updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { onSaleOnly: false });
            }} className="rounded-full border border-danger-border bg-danger-surface px-3 py-1.5 text-xs text-danger">
              Á tilboði ×
            </button>
          )}
        </div>
      )}

      {availableTags.filter((tag) => tag.slug !== PRODUCT_TAGS.KEYHOLE && tag.slug !== PRODUCT_TAGS.LOW_PRICE && !QUICK_PRODUCT_TAG_SLUGS.has(tag.slug)).length > 0 && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Önnur vörumerki">
          <span className="text-xs font-medium text-muted">Önnur merki:</span>
          {availableTags.filter((tag) => tag.slug !== PRODUCT_TAGS.KEYHOLE && tag.slug !== PRODUCT_TAGS.LOW_PRICE && !QUICK_PRODUCT_TAG_SLUGS.has(tag.slug)).map((tag) => (
            <button
              key={tag.slug}
              type="button"
              aria-pressed={selectedTags.some((selectedTag) => selectedTag.slug === tag.slug)}
              onClick={() => handleTagToggle(tag)}
              className={`rounded-full border px-3 py-1.5 text-xs transition ${selectedTags.some((selectedTag) => selectedTag.slug === tag.slug) ? "border-accent-border bg-accent-surface text-accent-foreground" : "border-border bg-surface-muted text-secondary hover:border-accent-border hover:text-accent-foreground"}`}
            >
              {tag.name}
            </button>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-border-subtle bg-surface p-4">
        <h3 className="text-sm font-semibold text-foreground">Verðbil</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-xs text-secondary">Lágmarksverð
            <input type="number" min="0" value={minPrice} onChange={(event) => {
              const value = event.target.value;
              setMinPrice(value);
              setPage(1);
              updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { minPrice: value });
            }} placeholder="0 kr." className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent" />
          </label>
          <label className="text-xs text-secondary">Hámarksverð
            <input type="number" min="0" value={maxPrice} onChange={(event) => {
              const value = event.target.value;
              setMaxPrice(value);
              setPage(1);
              updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { maxPrice: value });
            }} placeholder="Engin takmörk" className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent" />
          </label>
        </div>
        <p className="mt-2 text-xs text-muted">Síar vörurnar sem birtast á þessari síðu.</p>
      </div>

      {Array.from(new Set(products.map((product) => product.brand).filter((brand): brand is string => Boolean(brand)))).length > 0 && (
        <label className="flex max-w-md items-center gap-2 rounded-xl border border-border-subtle bg-surface p-4 text-sm text-secondary">
          Vörumerki
          <select value={selectedBrand} onChange={(event) => {
            const value = event.target.value;
            setSelectedBrand(value);
            setPage(1);
            updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { selectedBrand: value });
          }} className="min-w-0 flex-1 rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground">
            <option value="">Öll vörumerki</option>
            {Array.from(new Set(products.map((product) => product.brand).filter((brand): brand is string => Boolean(brand)))).sort((a, b) => a.localeCompare(b, "is")).map((brand) => <option key={brand} value={brand}>{brand}</option>)}
          </select>
        </label>
      )}

      <div className="rounded-xl border border-border-subtle bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Hráefni sem á að útiloka
            </h3>
            <p className="mt-1 text-xs text-secondary">
              Fela vörur þar sem innihaldstexti Krónunnar inniheldur orðið.
            </p>
          </div>

          {excludedIngredients.length > 0 && (
            <button
              type="button"
              onClick={() => setExcludedIngredients([])}
              className="text-xs font-medium text-accent-foreground hover:underline"
            >
              Hreinsa hráefnasíur
            </button>
          )}
        </div>

        <form
          className="mt-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            addExcludedIngredient(ingredientInput);
          }}
        >
          <input
            type="text"
            value={ingredientInput}
            onChange={(event) => setIngredientInput(event.target.value)}
            placeholder="Til dæmis aspartam"
            aria-label="Hráefni sem á að útiloka"
            className="min-w-0 flex-1 rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
          <button
            type="submit"
            className="rounded-lg border border-accent-border bg-accent-surface px-3 py-2 text-sm font-medium text-accent-foreground hover:bg-surface-hover"
          >
            Bæta við
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-2">
          {COMMON_INGREDIENT_EXCLUSIONS.map((suggestion) => {
            const selected = excludedIngredients.some(
              (ingredient) =>
                ingredient.toLocaleLowerCase("is-IS") ===
                suggestion.label.toLocaleLowerCase("is-IS")
            );

            return selected ? (
              <button
                key={suggestion.label}
                type="button"
                onClick={() =>
                  setExcludedIngredients((current) =>
                    current.filter((item) => item !== suggestion.label)
                  )
                }
                className="rounded-full border border-danger-border bg-danger-surface px-3 py-1.5 text-xs text-danger"
                aria-label={`Fjarlægja útilokað hráefni ${suggestion.label}`}
              >
                {suggestion.label} ×
              </button>
            ) : (
              <button
                key={suggestion.label}
                type="button"
                onClick={() => addExcludedIngredient(suggestion.label)}
                className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:border-accent-border hover:text-accent-foreground"
              >
                + {suggestion.label}
              </button>
            );
          })}
          {excludedIngredients
            .filter(
              (ingredient) =>
                !COMMON_INGREDIENT_EXCLUSIONS.some(
                  (suggestion) =>
                    suggestion.label.toLocaleLowerCase("is-IS") ===
                    ingredient.toLocaleLowerCase("is-IS")
                )
            )
            .map((ingredient) => (
            <button
              key={ingredient}
              type="button"
              onClick={() =>
                setExcludedIngredients((current) =>
                  current.filter((item) => item !== ingredient)
                )
              }
              className="rounded-full border border-danger-border bg-danger-surface px-3 py-1.5 text-xs text-danger"
              aria-label={`Fjarlægja útilokað hráefni ${ingredient}`}
            >
              {ingredient} ×
            </button>
            ))}
        </div>

        {detailsError && (excludedIngredients.length > 0 || ingredientInfoOnly) && (
          <p className="mt-3 text-xs text-warning">
            Ekki tókst að sækja innihaldsupplýsingar fyrir allar vörur.
          </p>
        )}
      </div>

      <label className="flex items-center gap-2 rounded-xl border border-border-subtle bg-surface p-4 text-sm text-secondary">
        <input type="checkbox" checked={ingredientInfoOnly} onChange={(event) => {
          const checked = event.target.checked;
          setIngredientInfoOnly(checked);
          setPage(1);
          updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { ingredientInfoOnly: checked });
        }} className="h-4 w-4 accent-emerald-500" />
        Aðeins vörur með innihaldsupplýsingum
      </label>

      <label className="flex items-center gap-2 rounded-xl border border-border-subtle bg-surface p-4 text-sm text-secondary">
        <input type="checkbox" checked={onSaleOnly} onChange={(event) => {
          const checked = event.target.checked;
          setOnSaleOnly(checked);
          setPage(1);
          updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { onSaleOnly: checked });
        }} className="h-4 w-4 accent-emerald-500" />
        Aðeins vörur á tilboði
      </label>

      <label className="flex items-center gap-2 rounded-xl border border-border-subtle bg-surface p-4 text-sm text-secondary">
        <input type="checkbox" checked={nutritionInfoOnly} onChange={(event) => {
          const checked = event.target.checked;
          setNutritionInfoOnly(checked);
          setPage(1);
          updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, 1, { nutritionInfoOnly: checked });
        }} className="h-4 w-4 accent-emerald-500" />
        Aðeins vörur með næringarupplýsingum
      </label>

      {isKeyhole && (
        <div className="rounded-xl border border-accent-border bg-accent-surface p-4">
          <p className="text-sm font-semibold text-accent-foreground">
            Skráargatið virkt
          </p>

          <p className="mt-1 text-sm text-accent-foreground/80">
            {query.trim()
              ? `Sýni vörur með Skráargatinu sem passa við „${query.trim()}“.`
              : "Skoðaðu vörur sem eru merktar Skráargatinu."}
          </p>
        </div>
      )}

      {selectedCategoryName && (
        <div className="rounded-xl border border-accent-border bg-accent-surface p-4">
          <p className="text-sm font-semibold text-accent-foreground">
            {selectedCategoryName}
          </p>

          <p className="mt-1 text-sm text-accent-foreground/80">
            Sýni vörur úr völdum flokki.
          </p>
        </div>
      )}

      {data && (
        <div
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 text-sm text-secondary"
        >
          <p>
            {data.count}{" "}
            {data.count % 10 === 1 &&
            data.count % 100 !== 11
              ? "vara fannst"
              : "vörur fundust"}
          </p>

          {availableOnly && !isKeyhole && (
            <p className="text-xs text-muted">
              {visibleProducts.length} af{" "}
              {allProducts.length} vörum á þessari
              síðu sýndar
            </p>
          )}

          {availabilityHiddenCount > 0 && (
            <button
              type="button"
              onClick={() =>
                handleAvailabilityChange(false)
              }
              className="text-xs text-accent-foreground hover:underline"
            >
              Sýna faldar vörur ({availabilityHiddenCount})
            </button>
          )}

          {ingredientHiddenCount > 0 && (
            <p className="text-xs text-muted">
              {ingredientHiddenCount} vara falin vegna hráefnasíu
            </p>
          )}

          {priceHiddenCount > 0 && (
            <p className="text-xs text-muted">{priceHiddenCount} vara falin vegna verðsíu</p>
          )}

          {onSaleOnly && saleHiddenCount > 0 && (
            <p className="text-xs text-muted">{saleHiddenCount} vara falin vegna tilboðssíu</p>
          )}

          {ingredientInfoOnly && ingredientInfoMissingCount > 0 && (
            <p className="text-xs text-muted">{ingredientInfoMissingCount} vara falin vegna skorts á innihaldsupplýsingum</p>
          )}

          {nutritionInfoOnly && nutritionInfoMissingCount > 0 && (
            <p className="text-xs text-muted">{nutritionInfoMissingCount} vara falin vegna skorts á næringarupplýsingum</p>
          )}

          {nutritionInfoOnly && nutritionError && (
            <p className="text-xs text-warning">Ekki tókst að sækja næringarupplýsingar fyrir allar vörur.</p>
          )}

          {detailsLoading && excludedIngredients.length > 0 && (
            <p className="text-xs text-muted">
              Sæki innihaldsupplýsingar...
            </p>
          )}
        </div>
      )}

      {visibleProducts.length > 1 && (
        <div className="flex justify-end">
          <label className="flex items-center gap-2 text-sm text-secondary">
            Raða eftir
            <select
              value={productSort}
              onChange={(event) => {
                const value = event.target.value as ProductSort;
                setProductSort(value);
                updateFilterUrl(query, selectedTags, selectedCategorySlug, availableOnly, page, { productSort: value });
              }}
              className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
              aria-label="Raða vörum eftir"
            >
              <option value="relevance">Mestu samræmi</option>
              <option value="name">Vöruheiti</option>
              <option value="price-low">Lægsta verð</option>
              <option value="price-high">Hæsta verð</option>
              <option value="discount-high">Mest afsláttur</option>
              <option value="unit-price-low">Lægsta samanburðarverð</option>
              <option value="protein-high">Mest prótein</option>
              <option value="fiber-high">Mest trefjar</option>
              <option value="energy-low">Minnstar hitaeiningar</option>
              <option value="sugar-low">Minnstur sykur</option>
            </select>
          </label>
        </div>
      )}

      {!hasActiveSearch && (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
          <h3 className="font-semibold text-foreground">
            Að hverju ertu að leita?
          </h3>

          <p className="mt-2 text-sm text-secondary">
            Sláðu inn að minnsta kosti tvo stafi
            eða veldu Skráargatið til að skoða vörur.
          </p>

          <p className="mt-6 text-xs font-medium uppercase tracking-wide text-muted">
            Tillögur að leit
          </p>

          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {suggestedSearches.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() =>
                  handleSearch(suggestion)
                }
                className="rounded-full border border-border bg-surface-muted px-4 py-2 text-sm text-secondary transition hover:border-accent-border hover:bg-accent-surface hover:text-accent-foreground"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div role="status">
          <span className="sr-only">
            Sæki vörur...
          </span>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {Array.from(
              { length: 8 },
              (_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl border border-border-subtle bg-surface p-4"
                >
                  <div className="aspect-square rounded-xl bg-surface-muted" />

                  <div className="mt-4 h-4 w-3/4 rounded bg-surface-muted" />

                  <div className="mt-2 h-3 w-1/2 rounded bg-surface-muted" />

                  <div className="mt-6 h-6 w-1/3 rounded bg-surface-muted" />
                </div>
              )
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-surface p-4"
        >
          <p className="text-sm font-medium text-danger">
            {error}
          </p>

          <p className="mt-1 text-xs text-danger/80">
            Reyndu aftur eftir smástund.
          </p>
        </div>
      )}

      {!loading &&
        !error &&
        hasActiveSearch &&
        data &&
        visibleProducts.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
            <h3 className="font-semibold text-foreground">
              {availableOnly
                ? "Engar tiltækar vörur fundust"
                : "Engar vörur fundust"}
            </h3>

            <p className="mt-2 text-sm text-secondary">
              {availableOnly && data.pageCount > 1
                ? "Prófaðu aðra síðu, breyttu leitarorðinu eða slökktu á síunni."
                : "Prófaðu annað leitarorð eða breyttu leitarsíunum."}
            </p>

            {availableOnly && (
              <button
                type="button"
                onClick={() =>
                  handleAvailabilityChange(false)
                }
                className="mt-4 rounded-lg border border-border bg-surface-muted px-4 py-2 text-sm font-medium text-foreground transition hover:bg-surface-hover"
              >
                Sýna allar vörur
              </button>
            )}
            {priceHiddenCount > 0 && <p className="mt-3 text-sm text-secondary">Breyttu verðbilinu til að sjá fleiri vörur.</p>}
            {page > 1 && (
              <button
                type="button"
                onClick={() => changePage(page - 1)}
                className="mt-4 ml-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-secondary transition hover:bg-surface-hover hover:text-foreground"
              >
                Fara á fyrri síðu
              </button>
            )}
          </div>
        )}

      {visibleProducts.length > 0 && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {sortedProducts.map((product) => (
            <ProductCard
              key={product.sku}
              product={product}
              nutrition={nutrition[product.sku]}
              nutritionLoading={nutritionLoading}
              nutritionError={Boolean(nutritionError)}
              isCompared={comparisonProducts.some((item) => item.sku === product.sku)}
              onToggleCompare={() => toggleComparison(product)}
              onOpenDetails={() => setSelectedProduct(product)}
            />
          ))}
        </div>
      )}

      {comparisonProducts.length > 0 && (
        <section className="rounded-2xl border border-accent-border bg-accent-surface p-4 sm:p-5" aria-labelledby="product-comparison-title">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="product-comparison-title" className="text-lg font-bold">Vörusamanburður</h2>
              <p className="mt-1 text-xs text-secondary">Veldu allt að þrjár vörur. Næringargildi eru sýnd þegar þau eru tiltæk.</p>
            </div>
            <button type="button" onClick={() => setComparisonProducts([])} className="text-xs text-secondary hover:text-foreground">Hreinsa</button>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-accent-border text-secondary">
                  <th className="px-2 py-2 font-medium">Upplýsingar</th>
                  {comparisonProducts.map((product) => <th key={product.sku} className="px-2 py-2 font-semibold text-foreground">{product.name}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-accent-border/60">
                <tr><th className="px-2 py-2 font-medium text-secondary">Verð</th>{comparisonProducts.map((product) => <td key={product.sku} className="px-2 py-2 font-medium">{formatPrice(product.onSale ? product.discountedPrice : product.price)}</td>)}</tr>
                <tr><th className="px-2 py-2 font-medium text-secondary">Samanburðarverð</th>{comparisonProducts.map((product) => <td key={product.sku} className="px-2 py-2">{product.pricePerKilo ? `${formatPrice(product.pricePerKilo)} / kg` : "—"}</td>)}</tr>
                <tr><th className="px-2 py-2 font-medium text-secondary">Magn í sölueiningu</th>{comparisonProducts.map((product) => <td key={product.sku} className="px-2 py-2">{comparisonDetails[product.sku]?.qtyInSalesUnit ?? "—"}</td>)}</tr>
                <tr><th className="px-2 py-2 font-medium text-secondary">Prótein</th>{comparisonProducts.map((product) => <td key={product.sku} className="px-2 py-2">{formatNutrient(normalizeNutrition(nutrition[product.sku])?.protein ?? null)}</td>)}</tr>
                <tr><th className="px-2 py-2 font-medium text-secondary">Trefjar</th>{comparisonProducts.map((product) => <td key={product.sku} className="px-2 py-2">{formatNutrient(normalizeNutrition(nutrition[product.sku])?.dietaryFiber ?? null)}</td>)}</tr>
                <tr><th className="px-2 py-2 font-medium text-secondary">Skráargatið</th>{comparisonProducts.map((product) => <td key={product.sku} className="px-2 py-2">{product.tags.some((tag) => tag.slug === PRODUCT_TAGS.KEYHOLE) ? "Já" : "Nei"}</td>)}</tr>
                <tr><th className="px-2 py-2 align-top font-medium text-secondary">Útilokað hráefni</th>{comparisonProducts.map((product) => {
                  const match = findExcludedIngredient(comparisonDetails[product.sku]?.description, excludedIngredients);
                  return <td key={product.sku} className={`px-2 py-2 align-top ${match ? "font-medium text-danger" : "text-secondary"}`}>{match ?? "Ekkert fundið"}</td>;
                })}</tr>
                <tr><th className="px-2 py-2 align-top font-medium text-secondary">Innihald</th>{comparisonProducts.map((product) => <td key={product.sku} className="max-w-xs whitespace-pre-wrap px-2 py-2 align-top text-secondary">{comparisonDetails[product.sku]?.description ?? "Engar innihaldsupplýsingar"}</td>)}</tr>
              </tbody>
            </table>
          </div>
          {comparisonDetailsLoading && <p className="mt-3 text-xs text-secondary">Sæki pakkaupplýsingar…</p>}
        </section>
      )}

      {data && data.pageCount > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-6">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => changePage(page - 1)}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition hover:bg-surface-hover disabled:opacity-40"
          >
            Fyrri
          </button>

          <span className="text-sm text-secondary">
            Síða {data.page} af {data.pageCount}
          </span>

          <button
            type="button"
            disabled={!data.hasNextPage || loading}
            onClick={() => changePage(page + 1)}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition hover:bg-surface-hover disabled:opacity-40"
          >
            Næsta
          </button>
        </div>
      )}

      <ProductDetailDialog
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

        </div>
      </div>
    </section>
  );
}
