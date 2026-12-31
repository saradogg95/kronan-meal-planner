"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { ExplorerProduct } from "@/lib/kronan/models";
import { findExcludedIngredient } from "@/lib/kronan/ingredient-filter";
import { formatPrice } from "@/lib/formatters";
import { useProductDetails } from "@/hooks/useProductDetails";

interface RecipeCard {
  token: string;
  name: string;
  displayName: string;
  slug: string;
  totalMinutes: number;
  servings?: number;
  ingredients?: string;
  mainImage: { image: string; alt?: string } | null;
}

interface RecipeDetail extends RecipeCard {
  directions?: string;
  ingredients?: string;
  items?: Array<{ quantity: number; product: Partial<ExplorerProduct> }>;
}

const recipeCategories = [
  { label: "Morgunmatur", occasionTag: 1 },
  { label: "Bröns", occasionTag: 2 },
  { label: "Eftirréttur", occasionTag: 3 },
  { label: "Veislan", occasionTag: 4 },
  { label: "Millimál", occasionTag: 34 },
];
const FAVORITES_KEY = "maltidaplan.favorite-recipes";

function removeRecipeFromUrl() {
  const params = new URLSearchParams(window.location.search);
  params.delete("recipe");
  const queryString = params.toString();
  window.history.replaceState(null, "", queryString ? `/recipes?${queryString}` : "/recipes");
}

export default function RecipeExplorer() {
  const router = useRouter();
  const [query, setQuery] = useState(() => typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("q") ?? "");
  const [selectedCategory, setSelectedCategory] = useState<typeof recipeCategories[number] | null>(() => {
    if (typeof window === "undefined") return null;
    const occasionTag = Number(new URLSearchParams(window.location.search).get("occasionTag"));
    return recipeCategories.find((category) => category.occasionTag === occasionTag) ?? null;
  });
  const [page, setPage] = useState(() => {
    if (typeof window === "undefined") return 1;
    const value = Number(new URLSearchParams(window.location.search).get("page"));
    return Number.isInteger(value) && value > 0 ? value : 1;
  });
  const [pageCount, setPageCount] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [recipes, setRecipes] = useState<RecipeCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeDetail | null>(null);
  const [selectedServings, setSelectedServings] = useState(1);
  const [copiedRecipe, setCopiedRecipe] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [excludedIngredients, setExcludedIngredients] = useState<string[]>([]);
  const [favoriteRecipes, setFavoriteRecipes] = useState<RecipeCard[]>([]);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);
  const [showFavorites, setShowFavorites] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("favorites") === "1");
  const [maxRecipeMinutes, setMaxRecipeMinutes] = useState(() => typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("maxMinutes") ?? "");
  const [hideExcludedRecipes, setHideExcludedRecipes] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("exclude") === "1");
  const [recipeOrder, setRecipeOrder] = useState<"default" | "top" | "cooking_time">(() => {
    if (typeof window === "undefined") return "default";
    const value = new URLSearchParams(window.location.search).get("orderBy");
    return value === "top" || value === "cooking_time" ? value : "default";
  });
  const openedRecipeSlug = useRef<string | null>(null);
  const recipeItemSkus = selectedRecipe?.items?.map((item) => item.product.sku).filter((sku): sku is string => Boolean(sku)) ?? [];
  const { details: recipeItemDetails } = useProductDetails(recipeItemSkus);

  function updateRecipeUrl(overrides: Partial<{
    query: string;
    category: typeof recipeCategories[number] | null;
    page: number;
    favorites: boolean;
    maxMinutes: string;
    hideExcluded: boolean;
    orderBy: "default" | "top" | "cooking_time";
    recipe: string | null;
  }> = {}) {
    const nextQuery = overrides.query ?? query;
    const nextCategory = overrides.category === undefined ? selectedCategory : overrides.category;
    const nextPage = overrides.page ?? page;
    const nextFavorites = overrides.favorites ?? showFavorites;
    const nextMaxMinutes = overrides.maxMinutes ?? maxRecipeMinutes;
    const nextHideExcluded = overrides.hideExcluded ?? hideExcludedRecipes;
    const nextOrder = overrides.orderBy ?? recipeOrder;
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextCategory) params.set("occasionTag", String(nextCategory.occasionTag));
    if (nextPage > 1) params.set("page", String(nextPage));
    if (nextFavorites) params.set("favorites", "1");
    if (nextMaxMinutes) params.set("maxMinutes", nextMaxMinutes);
    if (nextHideExcluded) params.set("exclude", "1");
    if (nextOrder !== "default") params.set("orderBy", nextOrder);
    const nextRecipe = overrides.recipe === undefined
      ? new URLSearchParams(window.location.search).get("recipe")
      : overrides.recipe;
    if (nextRecipe) params.set("recipe", nextRecipe);
    const queryString = params.toString();
    window.history.replaceState(null, "", queryString ? `/recipes?${queryString}` : "/recipes");
  }

  useEffect(() => {
    function loadExclusions() {
      const saved = window.localStorage.getItem("maltidaplan.excluded-ingredients");
      if (!saved) {
        setExcludedIngredients([]);
        return;
      }
      try {
        setExcludedIngredients(JSON.parse(saved) as string[]);
      } catch {
        setExcludedIngredients([]);
      }
    }

    loadExclusions();
    function handleIngredientPreferencesChange() {
      loadExclusions();
    }
    window.addEventListener("maltidaplan:ingredient-preferences-changed", handleIngredientPreferencesChange);
    return () => window.removeEventListener("maltidaplan:ingredient-preferences-changed", handleIngredientPreferencesChange);
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const saved = window.localStorage.getItem(FAVORITES_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as unknown;
          setFavoriteRecipes(Array.isArray(parsed) && parsed.every((item) => typeof item !== "string")
            ? parsed as RecipeCard[]
            : []);
        } catch {
          window.localStorage.removeItem(FAVORITES_KEY);
        }
      }
      setFavoritesLoaded(true);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (favoritesLoaded) window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteRecipes));
  }, [favoriteRecipes, favoritesLoaded]);

  function getRecipeIngredientWarning(recipe: RecipeCard | RecipeDetail) {
    return findExcludedIngredient(recipe.ingredients, excludedIngredients);
  }

  function toggleFavorite(recipe: RecipeCard | RecipeDetail) {
    setFavoriteRecipes((current) => {
      const next = current.some((item) => item.token === recipe.token)
        ? current.filter((item) => item.token !== recipe.token)
        : [...current, {
          token: recipe.token,
          name: recipe.name,
          displayName: recipe.displayName,
          slug: recipe.slug,
          totalMinutes: recipe.totalMinutes,
          servings: recipe.servings,
          ingredients: recipe.ingredients,
          mainImage: recipe.mainImage,
        }];
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("maltidaplan:favorite-recipes-changed"));
      return next;
    });
  }

  const normalizedRecipeQuery = query.trim().toLocaleLowerCase("is-IS");
  const visibleRecipes = (showFavorites ? favoriteRecipes : recipes)
    .filter((recipe) => !hideExcludedRecipes || !getRecipeIngredientWarning(recipe))
    .filter((recipe) => !showFavorites
      || !normalizedRecipeQuery
      || recipe.name.toLocaleLowerCase("is-IS").includes(normalizedRecipeQuery)
      || recipe.displayName.toLocaleLowerCase("is-IS").includes(normalizedRecipeQuery))
    .filter((recipe) => !maxRecipeMinutes || recipe.totalMinutes <= Number(maxRecipeMinutes));

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          q: query.trim(),
          page: String(page),
        });
        if (selectedCategory?.occasionTag) params.set("occasionTag", String(selectedCategory.occasionTag));
        if (recipeOrder !== "default") params.set("orderBy", recipeOrder);
        const response = await fetch(`/api/kronan/recipes?${params}`, { signal: controller.signal, cache: "no-store" });
        if (response.status === 429) throw new Error("rate-limit");
        if (!response.ok) throw new Error("recipes");
        const data = await response.json();
        setRecipes(data.recipes ?? data.results ?? []);
        setPageCount(data.pageCount ?? Math.max(1, Math.ceil((data.count ?? 0) / 12)));
        setHasNextPage(data.hasNextPage ?? Boolean(data.next));
        setError(null);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error instanceof Error && error.message === "rate-limit"
            ? "Of margar beiðnir. Reyndu aftur eftir smástund."
            : "Ekki tókst að sækja uppskriftir.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, query ? 400 : 0);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [page, query, selectedCategory, recipeOrder]);

  async function openRecipe(recipe: RecipeCard) {
    updateRecipeUrl({ recipe: recipe.slug });
    setDetailLoading(true);
    try {
      const response = await fetch(`/api/kronan/recipes/${encodeURIComponent(recipe.slug)}`, { cache: "no-store" });
      if (!response.ok) throw new Error("recipe detail");
      const detail = await response.json() as RecipeDetail;
      setSelectedRecipe(detail);
      setSelectedServings(detail.servings && detail.servings > 0 ? detail.servings : 1);
    } catch {
      setError("Ekki tókst að sækja uppskriftina.");
    } finally {
      setDetailLoading(false);
    }
  }

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("recipe");
    if (!slug || openedRecipeSlug.current === slug) return;
    openedRecipeSlug.current = slug;
    void fetch(`/api/kronan/recipes/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("recipe detail");
        const detail = await response.json() as RecipeDetail;
        setSelectedRecipe(detail);
        setSelectedServings(detail.servings && detail.servings > 0 ? detail.servings : 1);
      })
      .catch(() => setError("Ekki tókst að sækja uppskriftina."));
  }, []);

  useEffect(() => {
    if (!selectedRecipe) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedRecipe(null);
        removeRecipeFromUrl();
      }
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectedRecipe]);

  function closeRecipe() {
    setSelectedRecipe(null);
    removeRecipeFromUrl();
  }

  function clearRecipeFilters() {
    setQuery("");
    setSelectedCategory(null);
    setPage(1);
    setShowFavorites(false);
    setMaxRecipeMinutes("");
    setHideExcludedRecipes(false);
    setRecipeOrder("default");
    updateRecipeUrl({
      query: "",
      category: null,
      page: 1,
      favorites: false,
      maxMinutes: "",
      hideExcluded: false,
      orderBy: "default",
      recipe: null,
    });
  }

  function addRecipeToMealPlan(recipe: RecipeDetail) {
    const baseServings = recipe.servings && recipe.servings > 0 ? recipe.servings : 1;
    const scale = selectedServings / baseServings;
    window.localStorage.setItem(
      "maltidaplan.pending-meal-recipe",
      JSON.stringify({
        name: recipe.displayName || recipe.name,
        recipeToken: recipe.token,
        servings: selectedServings,
        items: (recipe.items ?? []).map((item) => ({
          quantity: Math.round(item.quantity * scale * 100) / 100,
          product: {
            sku: item.product.sku,
            name: item.product.name,
            thumbnail: item.product.thumbnail ?? null,
            price: item.product.price ?? 0,
            discountedPrice: item.product.discountedPrice ?? item.product.price ?? 0,
            discountPercent: item.product.discountPercent ?? 0,
            onSale: item.product.onSale ?? false,
            priceInfo: item.product.priceInfo ?? null,
            chargedByWeight: item.product.chargedByWeight ?? false,
            pricePerKilo: item.product.pricePerKilo ?? null,
            baseComparisonUnit: item.product.baseComparisonUnit ?? null,
            temporaryShortage: item.product.temporaryShortage ?? false,
            categoryPath: item.product.categoryPath ?? null,
            brand: item.product.brand ?? null,
            tags: [],
          },
        })),
      })
    );
    router.push("/meal-plan");
  }

  function scaledRecipeQuantity(quantity: number, recipe: RecipeDetail) {
    const baseServings = recipe.servings && recipe.servings > 0 ? recipe.servings : 1;
    return Math.round(quantity * (selectedServings / baseServings) * 100) / 100;
  }

  async function copyRecipe(recipe: RecipeDetail) {
    const text = [
      recipe.displayName || recipe.name,
      "",
      "Hráefni",
      recipe.ingredients || "Engar innihaldsupplýsingar.",
      "",
      "Leiðbeiningar",
      recipe.directions || "Engar leiðbeiningar.",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRecipe(true);
      window.setTimeout(() => setCopiedRecipe(false), 2000);
    } catch {
      setCopiedRecipe(false);
    }
  }

  function recipeCost(recipe: RecipeDetail) {
    let missingPrice = false;
    let unavailableProduct = false;
    const total = (recipe.items ?? []).reduce((sum, item) => {
      const price = item.product.price;
      if (typeof price !== "number" || price <= 0) {
        missingPrice = true;
        return sum;
      }
      if (item.product.temporaryShortage) unavailableProduct = true;
      const unitPrice = item.product.onSale && typeof item.product.discountedPrice === "number"
        ? item.product.discountedPrice
        : price;
      return sum + unitPrice * scaledRecipeQuantity(item.quantity, recipe);
    }, 0);
    return { total, missingPrice, unavailableProduct };
  }

  return (
    <section id="uppskriftir" className="scroll-mt-24 space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {showFavorites ? "Uppáhald" : query.trim() || selectedCategory ? "Uppskriftir" : "Allar uppskriftir"}
        </h2>
        <p className="mt-1 text-sm text-secondary">Finndu uppskriftir úr Krónan API-inu.</p>
      </div>
      <input type="search" value={query} onChange={(event) => { const value = event.target.value; setQuery(value); setPage(1); updateRecipeUrl({ query: value, page: 1 }); }} placeholder="Leita að uppskrift, hráefni eða rétti..." aria-label="Leita að uppskriftum" className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20" />

      <div className="flex flex-wrap gap-2" aria-label="Uppskriftarflokkar">
        <button type="button" onClick={() => { setShowFavorites(false); setSelectedCategory(null); setQuery(""); setPage(1); updateRecipeUrl({ favorites: false, category: null, query: "", page: 1 }); }} className={`rounded-full border px-4 py-2 text-sm font-medium ${!selectedCategory && !showFavorites ? "border-foreground bg-foreground text-background" : "border-border bg-surface text-secondary hover:bg-surface-hover"}`}>Allar</button>
        {recipeCategories.map((category) => <button key={category.label} type="button" onClick={() => { setSelectedCategory(category); setShowFavorites(false); setQuery(""); setPage(1); updateRecipeUrl({ category, favorites: false, query: "", page: 1 }); }} className={`rounded-full border px-4 py-2 text-sm font-medium ${selectedCategory?.label === category.label ? "border-accent-border bg-accent-surface text-accent-foreground" : "border-border bg-surface text-secondary hover:bg-surface-hover"}`}>{category.label}</button>)}
        <button type="button" onClick={() => { setShowFavorites(true); setSelectedCategory(null); setQuery(""); setPage(1); updateRecipeUrl({ favorites: true, category: null, query: "", page: 1 }); }} className={`rounded-full border px-4 py-2 text-sm font-medium ${showFavorites ? "border-warning bg-warning text-background" : "border-border bg-surface text-secondary hover:bg-surface-hover"}`}>Uppáhald ({favoriteRecipes.length})</button>
      </div>
      <label className="flex max-w-xs items-center gap-2 text-sm text-secondary">
        Hámarkstími
        <select value={maxRecipeMinutes} onChange={(event) => { const value = event.target.value; setMaxRecipeMinutes(value); setPage(1); updateRecipeUrl({ maxMinutes: value, page: 1 }); }} className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-foreground">
          <option value="">Allir tímar</option>
          <option value="30">30 mínútur</option>
          <option value="60">60 mínútur</option>
          <option value="90">90 mínútur</option>
        </select>
      </label>
      <label className="flex max-w-xs items-center gap-2 text-sm text-secondary">
        Raða eftir
        <select value={recipeOrder} onChange={(event) => {
          const value = event.target.value as "default" | "top" | "cooking_time";
          setRecipeOrder(value);
          setPage(1);
          updateRecipeUrl({ orderBy: value, page: 1 });
        }} className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-foreground">
          <option value="default">Sjálfgefið</option>
          <option value="top">Vinsælast</option>
          <option value="cooking_time">Stystur eldunartími</option>
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm text-secondary">
        <input type="checkbox" checked={hideExcludedRecipes} onChange={(event) => { const checked = event.target.checked; setHideExcludedRecipes(checked); updateRecipeUrl({ hideExcluded: checked }); }} className="h-4 w-4 accent-emerald-500" />
        Fela uppskriftir með útilokuðu hráefni
      </label>
      {(query.trim() || selectedCategory || showFavorites || maxRecipeMinutes || hideExcludedRecipes || recipeOrder !== "default") && (
        <button type="button" onClick={clearRecipeFilters} className="text-left text-xs font-medium text-accent-foreground hover:underline">
          Hreinsa síur
        </button>
      )}
      {(query.trim() || selectedCategory || showFavorites || maxRecipeMinutes || hideExcludedRecipes || recipeOrder !== "default") && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Virkar uppskriftasíur">
          <span className="text-xs font-medium text-muted">Virkar síur:</span>
          {query.trim() && (
            <button type="button" onClick={() => { setQuery(""); setPage(1); updateRecipeUrl({ query: "", page: 1 }); }} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:text-foreground">
              Leit: {query.trim()} ×
            </button>
          )}
          {selectedCategory && (
            <button type="button" onClick={() => { setSelectedCategory(null); setPage(1); updateRecipeUrl({ category: null, page: 1 }); }} className="rounded-full border border-accent-border bg-accent-surface px-3 py-1.5 text-xs text-accent-foreground">
              {selectedCategory.label} ×
            </button>
          )}
          {showFavorites && (
            <button type="button" onClick={() => { setShowFavorites(false); setPage(1); updateRecipeUrl({ favorites: false, page: 1 }); }} className="rounded-full border border-warning bg-warning/20 px-3 py-1.5 text-xs text-warning">
              Uppáhald ×
            </button>
          )}
          {maxRecipeMinutes && (
            <button type="button" onClick={() => { setMaxRecipeMinutes(""); setPage(1); updateRecipeUrl({ maxMinutes: "", page: 1 }); }} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:text-foreground">
              Hámarkstími: {maxRecipeMinutes} mínútur ×
            </button>
          )}
          {hideExcludedRecipes && (
            <button type="button" onClick={() => { setHideExcludedRecipes(false); updateRecipeUrl({ hideExcluded: false }); }} className="rounded-full border border-danger-border bg-danger-surface px-3 py-1.5 text-xs text-danger">
              Fela útilokuð hráefni ×
            </button>
          )}
          {recipeOrder !== "default" && (
            <button type="button" onClick={() => { setRecipeOrder("default"); setPage(1); updateRecipeUrl({ orderBy: "default", page: 1 }); }} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-xs text-secondary hover:text-foreground">
              Röðun: {recipeOrder === "top" ? "Vinsælast" : "Stystur eldunartími"} ×
            </button>
          )}
        </div>
      )}
      {loading && <p className="text-sm text-secondary">Sæki uppskriftir...</p>}
      {error && <p className="rounded-xl border border-danger-border bg-danger-surface p-4 text-sm text-danger">{error}</p>}
      {!loading && !error && visibleRecipes.length === 0 && <p className="rounded-xl border border-dashed border-border p-6 text-sm text-secondary">{showFavorites ? "Engar vistaðar uppáhaldsuppskriftir fundust." : "Engar uppskriftir fundust."}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleRecipes.map((recipe) => (
          <button key={recipe.token} type="button" onClick={() => void openRecipe(recipe)} className="overflow-hidden rounded-2xl border border-border-subtle bg-surface text-left transition hover:border-border focus-visible:outline-accent">
            <div className="relative aspect-[4/3] bg-surface-muted">
              {recipe.mainImage?.image ? <Image src={recipe.mainImage.image} alt={recipe.mainImage.alt || recipe.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 25vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-muted">Engin mynd</div>}
            </div>
            <div className="p-4"><h3 className="font-semibold text-foreground">{recipe.displayName || recipe.name}</h3><p className="mt-2 text-xs text-secondary">{recipe.totalMinutes} mínútur{recipe.servings ? ` · ${recipe.servings} skammtar` : ""}</p>{getRecipeIngredientWarning(recipe) && <p className="mt-2 text-xs font-medium text-danger">Inniheldur útilokað hráefni: {getRecipeIngredientWarning(recipe)}</p>}</div>
          </button>
        ))}
      </div>

      {!loading && !error && pageCount > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-6">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => { const nextPage = Math.max(1, page - 1); setPage(nextPage); updateRecipeUrl({ page: nextPage }); }}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium hover:bg-surface-hover disabled:opacity-40"
          >
            Fyrri
          </button>
          <span className="text-sm text-secondary">
            Síða {page} af {pageCount}
          </span>
          <button
            type="button"
            disabled={!hasNextPage}
            onClick={() => { const nextPage = page + 1; setPage(nextPage); updateRecipeUrl({ page: nextPage }); }}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium hover:bg-surface-hover disabled:opacity-40"
          >
            Næsta
          </button>
        </div>
      )}
      {(selectedRecipe || detailLoading) && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) closeRecipe(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="recipe-title" className="max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl border border-border bg-surface p-5 sm:rounded-2xl sm:p-7">
            {detailLoading && !selectedRecipe ? <p className="text-secondary">Sæki uppskrift...</p> : selectedRecipe && <>
              <div className="flex items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-wide text-muted">Uppskrift</p><h2 id="recipe-title" className="mt-1 text-2xl font-bold">{selectedRecipe.displayName || selectedRecipe.name}</h2></div><div className="flex flex-wrap justify-end gap-2"><button type="button" onClick={() => void copyRecipe(selectedRecipe)} className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-secondary hover:text-foreground">{copiedRecipe ? "Afritað" : "Afrita uppskrift"}</button><button type="button" onClick={() => void openRecipe(selectedRecipe)} className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-secondary hover:text-foreground">Uppfæra upplýsingar</button><button type="button" onClick={() => toggleFavorite(selectedRecipe)} className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-secondary hover:text-warning" aria-pressed={favoriteRecipes.some((recipe) => recipe.token === selectedRecipe.token)}>{favoriteRecipes.some((recipe) => recipe.token === selectedRecipe.token) ? "★ Uppáhald" : "☆ Uppáhald"}</button><button type="button" autoFocus onClick={() => setSelectedRecipe(null)} aria-label="Loka uppskrift" className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-lg">×</button></div></div>
              <div className="mt-5 grid gap-6 md:grid-cols-[0.8fr_1.2fr]"><div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-muted">{selectedRecipe.mainImage?.image && <Image src={selectedRecipe.mainImage.image} alt={selectedRecipe.mainImage.alt || selectedRecipe.name} fill sizes="(max-width: 768px) 90vw, 35vw" className="object-cover" />}</div><div className="space-y-5 text-sm"><p className="text-secondary">{selectedRecipe.totalMinutes} mínútur{selectedRecipe.servings ? ` · ${selectedRecipe.servings} skammtar` : ""}</p><label className="block text-sm text-secondary">Fjöldi skammta<input type="number" min="1" max="100" value={selectedServings} onChange={(event) => setSelectedServings(Math.max(1, Math.min(100, Number(event.target.value) || 1)))} className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none focus:border-accent" /></label>{(selectedRecipe.items?.length ?? 0) > 0 && <div className="rounded-lg border border-border-subtle bg-surface-muted p-3"><p className="font-semibold">Áætlaður kostnaður</p><p className="mt-1 text-lg font-bold">{formatPrice(recipeCost(selectedRecipe).total)}</p><p className="text-xs text-secondary">{formatPrice(recipeCost(selectedRecipe).total / selectedServings)} á skammt</p>{recipeCost(selectedRecipe).missingPrice && <p className="mt-2 text-xs text-warning">Verð vantar fyrir eina eða fleiri vörur.</p>}{recipeCost(selectedRecipe).unavailableProduct && <p className="mt-1 text-xs text-warning">Ein eða fleiri vara er tímabundið uppseld.</p>}</div>}{getRecipeIngredientWarning(selectedRecipe) && <p className="rounded-lg border border-danger-border bg-danger-surface p-3 font-medium text-danger">Inniheldur útilokað hráefni: {getRecipeIngredientWarning(selectedRecipe)}</p>}{!selectedRecipe.ingredients?.trim() && <p className="rounded-lg border border-border bg-surface-muted p-3 font-medium text-warning">Innihald uppskriftarinnar er ekki tiltækt og því ekki hægt að staðfesta hráefnin.</p>}{selectedRecipe.ingredients && <div><h3 className="font-semibold">Hráefni</h3><p className="mt-2 whitespace-pre-wrap text-secondary">{selectedRecipe.ingredients}</p></div>}{selectedRecipe.items && selectedRecipe.items.length > 0 && <div><h3 className="font-semibold">Tengdar vörur</h3><div className="mt-2 space-y-2">{selectedRecipe.items.map((item, index) => { const excluded = findExcludedIngredient(recipeItemDetails[item.product.sku ?? ""]?.description, excludedIngredients); return <div key={`${item.product.sku ?? item.product.name ?? "item"}-${index}`} className="flex items-center gap-3 rounded-lg border border-border-subtle bg-surface-muted p-2">{item.product.thumbnail && <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-stone-100"><Image src={item.product.thumbnail} alt={item.product.name ?? "Vara"} fill sizes="40px" className="object-contain p-1" /></div>}<span className="min-w-0 flex-1 text-secondary">{item.product.name ?? "Óþekkt vara"}</span><span className="font-medium tabular-nums text-foreground">{scaledRecipeQuantity(item.quantity, selectedRecipe)}</span>{item.product.temporaryShortage && <span className="text-xs font-medium text-warning">Tímabundið uppselt</span>}{!item.product.sku && <span className="text-xs font-medium text-muted">Vara ekki tengd</span>}{excluded && <span className="text-xs font-medium text-danger">Inniheldur {excluded}</span>}</div>; })}</div></div>}{selectedRecipe.directions && <div><h3 className="font-semibold">Leiðbeiningar</h3><p className="mt-2 whitespace-pre-wrap text-secondary">{selectedRecipe.directions}</p></div>}<button type="button" onClick={() => addRecipeToMealPlan(selectedRecipe)} className="w-full rounded-lg bg-accent px-4 py-2 font-medium text-background hover:bg-accent-foreground">Bæta í vikumatseðil</button></div></div>
            </>}
          </section>
        </div>
      )}
    </section>
  );
}
