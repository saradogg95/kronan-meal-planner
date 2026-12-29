"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import type { ExplorerProduct } from "@/lib/kronan/models";

interface RecipeCard {
  token: string;
  name: string;
  displayName: string;
  slug: string;
  totalMinutes: number;
  servings?: number;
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

export default function RecipeExplorer() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<typeof recipeCategories[number] | null>(null);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [recipes, setRecipes] = useState<RecipeCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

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
        const response = await fetch(`/api/kronan/recipes?${params}`, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error("recipes");
        const data = await response.json();
        setRecipes(data.recipes ?? data.results ?? []);
        setPageCount(data.pageCount ?? Math.max(1, Math.ceil((data.count ?? 0) / 12)));
        setHasNextPage(data.hasNextPage ?? Boolean(data.next));
        setError(null);
      } catch {
        if (!controller.signal.aborted) setError("Ekki tókst að sækja uppskriftir.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, query ? 400 : 0);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [page, query, selectedCategory]);

  async function openRecipe(recipe: RecipeCard) {
    setDetailLoading(true);
    try {
      const response = await fetch(`/api/kronan/recipes/${encodeURIComponent(recipe.slug)}`, { cache: "no-store" });
      if (!response.ok) throw new Error("recipe detail");
      setSelectedRecipe(await response.json() as RecipeDetail);
    } catch {
      setError("Ekki tókst að sækja uppskriftina.");
    } finally {
      setDetailLoading(false);
    }
  }

  function addRecipeToMealPlan(recipe: RecipeDetail) {
    window.localStorage.setItem(
      "maltidaplan.pending-meal-recipe",
      JSON.stringify({
        name: recipe.displayName || recipe.name,
        recipeToken: recipe.token,
        items: (recipe.items ?? []).map((item) => ({
          quantity: item.quantity,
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

  return (
    <section id="uppskriftir" className="scroll-mt-24 space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {query.trim() || selectedCategory ? "Uppskriftir" : "Allar uppskriftir"}
        </h2>
        <p className="mt-1 text-sm text-secondary">Finndu uppskriftir úr Krónan API-inu.</p>
      </div>
      <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Leita að uppskrift, hráefni eða rétti..." aria-label="Leita að uppskriftum" className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20" />

      <div className="flex flex-wrap gap-2" aria-label="Uppskriftarflokkar">
        <button type="button" onClick={() => { setSelectedCategory(null); setPage(1); }} className={`rounded-full border px-4 py-2 text-sm font-medium ${!selectedCategory ? "border-foreground bg-foreground text-background" : "border-border bg-surface text-secondary hover:bg-surface-hover"}`}>Allar</button>
        {recipeCategories.map((category) => <button key={category.label} type="button" onClick={() => { setSelectedCategory(category); setQuery(""); setPage(1); }} className={`rounded-full border px-4 py-2 text-sm font-medium ${selectedCategory?.label === category.label ? "border-accent-border bg-accent-surface text-accent-foreground" : "border-border bg-surface text-secondary hover:bg-surface-hover"}`}>{category.label}</button>)}
      </div>
      {loading && <p className="text-sm text-secondary">Sæki uppskriftir...</p>}
      {error && <p className="rounded-xl border border-danger-border bg-danger-surface p-4 text-sm text-danger">{error}</p>}
      {!loading && !error && recipes.length === 0 && <p className="rounded-xl border border-dashed border-border p-6 text-sm text-secondary">Engar uppskriftir fundust.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {recipes.map((recipe) => (
          <button key={recipe.token} type="button" onClick={() => void openRecipe(recipe)} className="overflow-hidden rounded-2xl border border-border-subtle bg-surface text-left transition hover:border-border focus-visible:outline-accent">
            <div className="relative aspect-[4/3] bg-surface-muted">
              {recipe.mainImage?.image ? <Image src={recipe.mainImage.image} alt={recipe.mainImage.alt || recipe.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 25vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-muted">Engin mynd</div>}
            </div>
            <div className="p-4"><h3 className="font-semibold text-foreground">{recipe.displayName || recipe.name}</h3><p className="mt-2 text-xs text-secondary">{recipe.totalMinutes} mínútur{recipe.servings ? ` · ${recipe.servings} skammtar` : ""}</p></div>
          </button>
        ))}
      </div>

      {!loading && !error && pageCount > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-6">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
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
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium hover:bg-surface-hover disabled:opacity-40"
          >
            Næsta
          </button>
        </div>
      )}
      {(selectedRecipe || detailLoading) && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedRecipe(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="recipe-title" className="max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl border border-border bg-surface p-5 sm:rounded-2xl sm:p-7">
            {detailLoading && !selectedRecipe ? <p className="text-secondary">Sæki uppskrift...</p> : selectedRecipe && <>
              <div className="flex items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-wide text-muted">Uppskrift</p><h2 id="recipe-title" className="mt-1 text-2xl font-bold">{selectedRecipe.displayName || selectedRecipe.name}</h2></div><button type="button" onClick={() => setSelectedRecipe(null)} aria-label="Loka uppskrift" className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-lg">×</button></div>
              <div className="mt-5 grid gap-6 md:grid-cols-[0.8fr_1.2fr]"><div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-muted">{selectedRecipe.mainImage?.image && <Image src={selectedRecipe.mainImage.image} alt={selectedRecipe.mainImage.alt || selectedRecipe.name} fill sizes="(max-width: 768px) 90vw, 35vw" className="object-cover" />}</div><div className="space-y-5 text-sm"><p className="text-secondary">{selectedRecipe.totalMinutes} mínútur{selectedRecipe.servings ? ` · ${selectedRecipe.servings} skammtar` : ""}</p>{selectedRecipe.ingredients && <div><h3 className="font-semibold">Hráefni</h3><p className="mt-2 whitespace-pre-wrap text-secondary">{selectedRecipe.ingredients}</p></div>}{selectedRecipe.directions && <div><h3 className="font-semibold">Leiðbeiningar</h3><p className="mt-2 whitespace-pre-wrap text-secondary">{selectedRecipe.directions}</p></div>}<button type="button" onClick={() => addRecipeToMealPlan(selectedRecipe)} className="w-full rounded-lg bg-accent px-4 py-2 font-medium text-background hover:bg-accent-foreground">Bæta í vikumatseðil</button></div></div>
            </>}
          </section>
        </div>
      )}
    </section>
  );
}
