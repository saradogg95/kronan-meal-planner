"use client";

import { useMemo } from "react";

import { useProductNutrition } from "@/hooks/useProductNutrition";
import { normalizeNutrition } from "@/lib/kronan/nutrition";
import { formatNutrient } from "@/lib/formatters";

interface PlannedProduct {
  sku: string;
  name: string;
}

interface NutritionDay {
  name: string;
  products: PlannedProduct[];
}

interface MealNutritionSummaryProps {
  days: NutritionDay[];
}

function ProductNutritionLine({ product, nutrition }: { product: PlannedProduct; nutrition: ReturnType<typeof normalizeNutrition> }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface-muted p-3">
      <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
      {nutrition ? (
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <span className="text-secondary">Hitaeiningar</span>
          <span className="text-right font-medium tabular-nums">{formatNutrient(nutrition.energyKcal, "kcal")}</span>
          <span className="text-secondary">Prótein</span>
          <span className="text-right font-medium tabular-nums">{formatNutrient(nutrition.protein)}</span>
          <span className="text-secondary">Kolvetni</span>
          <span className="text-right font-medium tabular-nums">{formatNutrient(nutrition.carbohydrates)}</span>
          <span className="text-secondary">Fita</span>
          <span className="text-right font-medium tabular-nums">{formatNutrient(nutrition.fat)}</span>
          <span className="text-secondary">Trefjar</span>
          <span className="text-right font-medium tabular-nums">{formatNutrient(nutrition.dietaryFiber)}</span>
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted">Næringargildi ekki tiltæk.</p>
      )}
    </div>
  );
}

export default function MealNutritionSummary({ days }: MealNutritionSummaryProps) {
  const products = useMemo(() => {
    const unique = new Map<string, PlannedProduct>();
    for (const day of days) {
      for (const product of day.products) unique.set(product.sku, product);
    }
    return Array.from(unique.values());
  }, [days]);
  const { nutrition, loading, error } = useProductNutrition(products.map((product) => product.sku));

  if (products.length === 0) return null;

  return (
    <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5" aria-labelledby="meal-nutrition-title">
      <div>
        <h2 id="meal-nutrition-title" className="text-xl font-bold">Næring í vikumatseðli</h2>
        <p className="mt-1 text-xs text-secondary">
          Næringargildi fyrir tengdar vörur eftir degi. Ekki er lögð saman næring milli vara þar sem mælieiningagrunnur API-sins er ekki staðfestur.
        </p>
      </div>
      {loading && <p className="text-sm text-secondary" role="status">Sæki næringargildi…</p>}
      {error && <p className="text-sm text-danger" role="alert">Ekki tókst að sækja næringargildi.</p>}
      {!loading && !error && (
        <div className="grid gap-4 lg:grid-cols-2">
          {days.filter((day) => day.products.length > 0).map((day) => (
            <div key={day.name} className="space-y-2">
              <h3 className="font-semibold text-foreground">{day.name}</h3>
              {day.products.map((product) => (
                <ProductNutritionLine key={product.sku} product={product} nutrition={normalizeNutrition(nutrition[product.sku])} />
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
