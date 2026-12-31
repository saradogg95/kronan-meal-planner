"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import ProductCard from "@/components/products/ProductCard";
import type { ExplorerProduct } from "@/lib/kronan/models";
import { findExcludedIngredient } from "@/lib/kronan/ingredient-filter";

interface FavoriteRecipe {
  token: string;
  name: string;
  displayName: string;
  slug: string;
  totalMinutes: number;
  servings?: number;
  ingredients?: string;
  mainImage: { image: string; alt?: string } | null;
}

const PRODUCTS_KEY = "maltidaplan.favorite-products";
const RECIPES_KEY = "maltidaplan.favorite-recipes";
const EXCLUDED_INGREDIENTS_KEY = "maltidaplan.excluded-ingredients";

export default function FavoritesPanel() {
  const [products, setProducts] = useState<ExplorerProduct[]>([]);
  const [recipes, setRecipes] = useState<FavoriteRecipe[]>([]);
  const [search, setSearch] = useState("");
  const [excludedIngredients, setExcludedIngredients] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);
  const [ingredientWarnings, setIngredientWarnings] = useState<Record<string, string>>({});

  useEffect(() => {
    function loadFavorites() {
      try {
        setProducts(JSON.parse(window.localStorage.getItem(PRODUCTS_KEY) ?? "[]") as ExplorerProduct[]);
      } catch {
        setProducts([]);
      }
      try {
        setRecipes(JSON.parse(window.localStorage.getItem(RECIPES_KEY) ?? "[]") as FavoriteRecipe[]);
      } catch {
        setRecipes([]);
      }
      try {
        setExcludedIngredients(JSON.parse(window.localStorage.getItem(EXCLUDED_INGREDIENTS_KEY) ?? "[]") as string[]);
      } catch {
        setExcludedIngredients([]);
      }
    }

    const timeout = window.setTimeout(loadFavorites, 0);
    window.addEventListener("maltidaplan:favorite-products-changed", loadFavorites);
    window.addEventListener("maltidaplan:favorite-recipes-changed", loadFavorites);
    window.addEventListener("maltidaplan:ingredient-preferences-changed", loadFavorites);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("maltidaplan:favorite-products-changed", loadFavorites);
      window.removeEventListener("maltidaplan:favorite-recipes-changed", loadFavorites);
    window.removeEventListener("maltidaplan:ingredient-preferences-changed", loadFavorites);
    };
  }, []);

  useEffect(() => {
    function clearWarningsLater() {
      const timeout = window.setTimeout(() => setIngredientWarnings({}), 0);
      return () => window.clearTimeout(timeout);
    }

    if (products.length === 0) {
      return clearWarningsLater();
    }
    const saved = window.localStorage.getItem(EXCLUDED_INGREDIENTS_KEY);
    if (!saved) {
      return clearWarningsLater();
    }
    let exclusions: string[];
    try {
      exclusions = JSON.parse(saved) as string[];
    } catch {
      return clearWarningsLater();
    }
    if (exclusions.length === 0) {
      return clearWarningsLater();
    }

    const controller = new AbortController();
    void fetch("/api/kronan/products/details", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skus: products.map((product) => product.sku) }),
      signal: controller.signal,
      cache: "no-store",
    }).then(async (response) => {
      if (!response.ok) return;
      const details = await response.json() as Record<string, { description?: string | null } | null>;
      const warnings: Record<string, string> = {};
      for (const product of products) {
        const match = findExcludedIngredient(details[product.sku]?.description, exclusions);
        if (match) warnings[product.sku] = match;
      }
      if (!controller.signal.aborted) setIngredientWarnings(warnings);
    }).catch(() => undefined);
    return () => controller.abort();
  }, [products]);

  async function refreshFavoriteProducts() {
    if (products.length === 0) return;
    setRefreshing(true);
    setRefreshMessage(null);
    try {
      const response = await fetch("/api/kronan/products/details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skus: products.map((product) => product.sku) }),
        cache: "no-store",
      });
      if (!response.ok) throw new Error("refresh");
      const details = await response.json() as Record<string, Partial<ExplorerProduct> | null>;
      const refreshed = products.map((product) => {
        const detail = details[product.sku];
        return detail ? { ...product, ...detail, tags: detail.tags ?? product.tags } : product;
      });
      setProducts(refreshed);
      window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(refreshed));
      setRefreshMessage("Verð og framboð uppáhaldsvörunnar hafa verið uppfærð.");
    } catch {
      setRefreshMessage("Ekki tókst að uppfæra uppáhaldsvörurnar.");
    } finally {
      setRefreshing(false);
    }
  }

  const normalizedSearch = search.trim().toLocaleLowerCase("is-IS");
  const filteredProducts = products.filter((product) => [
    product.name,
    product.brand ?? "",
    product.categoryPath ?? "",
  ].some((value) => value.toLocaleLowerCase("is-IS").includes(normalizedSearch)));
  const filteredRecipes = recipes.filter((recipe) => [recipe.name, recipe.displayName].some((value) => value.toLocaleLowerCase("is-IS").includes(normalizedSearch)));

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Uppáhald</h1>
        <p className="mt-1 text-sm text-secondary">Vörur og uppskriftir sem þú hefur vistað.</p>
        {(products.length > 0 || recipes.length > 0) && (
          <label className="mt-4 block max-w-xl text-sm text-secondary">
            Leita í uppáhaldi
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Leita eftir heiti, vörumerki eða flokki"
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-foreground outline-none placeholder:text-muted focus:border-accent"
            />
          </label>
        )}
      </div>

      <section aria-labelledby="favorite-products-title" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h2 id="favorite-products-title" className="text-2xl font-bold">Uppáhaldsvörur</h2>
          <div className="flex flex-wrap items-center justify-end gap-3">
            {products.length > 0 && <button type="button" onClick={() => void refreshFavoriteProducts()} disabled={refreshing} className="text-sm text-accent-foreground hover:underline disabled:cursor-not-allowed disabled:opacity-60">{refreshing ? "Uppfæri…" : "Uppfæra verð og framboð"}</button>}
            <Link href="/products" className="text-sm text-accent-foreground hover:underline">Skoða vörur</Link>
          </div>
        </div>
        {refreshMessage && <p className="text-xs text-secondary" role="status">{refreshMessage}</p>}
        {filteredProducts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-sm text-secondary">{products.length === 0 ? "Engar uppáhaldsvörur vistaðar." : "Engar vörur passa við leitina."}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => <ProductCard key={product.sku} product={product} ingredientWarning={ingredientWarnings[product.sku]} />)}
          </div>
        )}
      </section>

      <section aria-labelledby="favorite-recipes-title" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h2 id="favorite-recipes-title" className="text-2xl font-bold">Uppáhaldsuppskriftir</h2>
          <Link href="/recipes" className="text-sm text-accent-foreground hover:underline">Skoða uppskriftir</Link>
        </div>
        {filteredRecipes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-sm text-secondary">{recipes.length === 0 ? "Engar uppáhaldsuppskriftir vistaðar." : "Engar uppskriftir passa við leitina."}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredRecipes.map((recipe) => (
              <Link key={recipe.token} href={`/recipes?recipe=${encodeURIComponent(recipe.slug)}`} className="overflow-hidden rounded-2xl border border-border-subtle bg-surface transition hover:border-border">
                <div className="relative aspect-[4/3] bg-surface-muted">
                  {recipe.mainImage?.image ? <Image src={recipe.mainImage.image} alt={recipe.mainImage.alt || recipe.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 25vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-muted">Engin mynd</div>}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold">{recipe.displayName || recipe.name}</h3>
                  <p className="mt-2 text-xs text-secondary">{recipe.totalMinutes} mínútur{recipe.servings ? ` · ${recipe.servings} skammtar` : ""}</p>
                  {findExcludedIngredient(recipe.ingredients, excludedIngredients) && <p className="mt-2 text-xs font-medium text-danger">Inniheldur útilokað hráefni: {findExcludedIngredient(recipe.ingredients, excludedIngredients)}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
