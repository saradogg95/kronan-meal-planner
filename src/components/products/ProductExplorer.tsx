
"use client";

import { useState } from "react";

import ProductCard from "./ProductCard";
import CategoryBrowser from "./CategoryBrowser";
import ProductDetailDialog from "./ProductDetailDialog";
import Toggle from "@/components/ui/Toggle";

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
  filterProductsByIngredients,
} from "@/lib/kronan/ingredient-filter";

const KEYHOLE_TAG: ProductTag = {
  slug: PRODUCT_TAGS.KEYHOLE,
  name: "Skráargatið",
};

const suggestedSearches = [
  "Kjúklingur",
  "Hafrar",
  "Skyr",
  "Brokkolí",
  "Kínóa",
];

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
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const [availableOnly, setAvailableOnly] =
    useState(true);

  const [selectedTag, setSelectedTag] =
    useState<ProductTag | null>(null);

  const [selectedCategorySlug, setSelectedCategorySlug] =
    useState<string | null>(null);
  const [excludedIngredients, setExcludedIngredients] =
    useState<string[]>([]);
  const [ingredientInput, setIngredientInput] = useState("");
  const [selectedProduct, setSelectedProduct] =
    useState<import("@/lib/kronan/models").ExplorerProduct | null>(null);

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useProductCategories();

  const selectedCategoryName = findCategoryName(
    categories,
    selectedCategorySlug
  );

  const isKeyhole =
    selectedTag?.slug === PRODUCT_TAGS.KEYHOLE;

  const { data, loading, error } = useProductSearch(
    query,
    page,
    selectedTag,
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
    excludedIngredients.length > 0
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

  const {
    nutrition,
    loading: nutritionLoading,
    error: nutritionError,
  } = useProductNutrition(
    products.map((product) => product.sku)
  );

  const hasActiveSearch =
    selectedTag !== null ||
    selectedCategorySlug !== null ||
    query.trim().length >= 2;

  function handleSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleTagChange(tag: ProductTag | null) {
    setSelectedTag(tag);
    setPage(1);
  }

  function handleCategoryChange(slug: string | null) {
    setSelectedCategorySlug(slug || null);
    setQuery("");
    setPage(1);
  }

  function handleAvailabilityChange(
    checked: boolean
  ) {
    setAvailableOnly(checked);

    if (isKeyhole) {
      setPage(1);
    }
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
              handleTagChange(
                isKeyhole ? null : KEYHOLE_TAG
              );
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
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={
              selectedTag === null &&
              selectedCategorySlug === null
            }
            onClick={() => handleTagChange(null)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              selectedTag === null &&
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
              handleTagChange(
                isKeyhole ? null : KEYHOLE_TAG
              )
            }
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
              isKeyhole
                ? "border-accent-border bg-accent-surface text-accent-foreground"
                : "border-border bg-surface text-secondary hover:border-accent-border hover:bg-accent-surface"
            }`}
          >
            Skráargatið
          </button>
        </div>

        <Toggle
          label="Aðeins vörur á lager"
          checked={availableOnly}
          onChange={handleAvailabilityChange}
        />
      </div>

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

        {detailsError && excludedIngredients.length > 0 && (
          <p className="mt-3 text-xs text-warning">
            Ekki tókst að sækja innihaldsupplýsingar fyrir allar vörur.
          </p>
        )}
      </div>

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
              {products.length} af{" "}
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

          {detailsLoading && excludedIngredients.length > 0 && (
            <p className="text-xs text-muted">
              Sæki innihaldsupplýsingar...
            </p>
          )}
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
        products.length === 0 && (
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
          </div>
        )}

      {products.length > 0 && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.sku}
              product={product}
              nutrition={nutrition[product.sku]}
              nutritionLoading={nutritionLoading}
              nutritionError={Boolean(nutritionError)}
              onOpenDetails={() => setSelectedProduct(product)}
            />
          ))}
        </div>
      )}

      {data && data.pageCount > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-6">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() =>
              setPage((current) =>
                Math.max(1, current - 1)
              )
            }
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
            onClick={() =>
              setPage((current) => current + 1)
            }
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
