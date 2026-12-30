"use client";

import { useMemo } from "react";

import { formatPrice } from "@/lib/formatters";
import type { ExplorerProduct } from "@/lib/kronan/models";

interface PlannedMeal {
  name: string;
  servings?: number;
  product?: ExplorerProduct;
  recipeItems?: Array<{ quantity: number; product: ExplorerProduct }>;
}

interface CostDay {
  name: string;
  meals: PlannedMeal[];
}

interface MealCostSummaryProps {
  days: CostDay[];
}

function getMealCost(meal: PlannedMeal) {
  const servings = meal.servings ?? 1;
  let total = 0;
  let missingPrice = false;

  if (meal.product) {
    const price = meal.product.onSale ? meal.product.discountedPrice : meal.product.price;
    if (price > 0) total += price * servings;
    else missingPrice = true;
  }

  for (const item of meal.recipeItems ?? []) {
    const price = item.product.onSale ? item.product.discountedPrice : item.product.price;
    if (price > 0) total += price * item.quantity * servings;
    else missingPrice = true;
  }

  return { total, missingPrice };
}

export default function MealCostSummary({ days }: MealCostSummaryProps) {
  const dayCosts = useMemo(() => days.map((day) => ({
    ...day,
    meals: day.meals.map((meal) => ({ ...meal, cost: getMealCost(meal) })),
  })), [days]);
  const weekTotal = dayCosts.reduce(
    (sum, day) => sum + day.meals.reduce((daySum, meal) => daySum + meal.cost.total, 0),
    0
  );
  const hasMeals = dayCosts.some((day) => day.meals.length > 0);

  if (!hasMeals) return null;

  return (
    <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5" aria-labelledby="meal-cost-title">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 id="meal-cost-title" className="text-xl font-bold">Kostnaður vikumatseðils</h2>
          <p className="mt-1 text-xs text-secondary">Áætlað verð miðað við núverandi vöruverð frá Krónu.</p>
        </div>
        <p className="text-lg font-bold tabular-nums">{formatPrice(weekTotal)}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {dayCosts.filter((day) => day.meals.length > 0).map((day) => {
          const dayTotal = day.meals.reduce((sum, meal) => sum + meal.cost.total, 0);
          const hasMissingPrice = day.meals.some((meal) => meal.cost.missingPrice);
          return (
            <div key={day.name} className="rounded-xl border border-border-subtle bg-surface-muted p-3">
              <p className="font-semibold">{day.name}</p>
              <p className="mt-1 text-lg font-bold tabular-nums">{formatPrice(dayTotal)}</p>
              {hasMissingPrice && <p className="mt-1 text-xs text-warning">Verð vantar fyrir hluta listans.</p>}
              <ul className="mt-2 space-y-1 text-xs text-secondary">
                {day.meals.map((meal) => (
                  <li key={`${day.name}-${meal.name}`} className="flex justify-between gap-2">
                    <span className="truncate">{meal.name}</span>
                    <span className="shrink-0 tabular-nums">{formatPrice(meal.cost.total)}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted">Verð getur breyst og vörur sem hafa ekkert verð eru ekki taldar með í samtölunni.</p>
    </section>
  );
}
