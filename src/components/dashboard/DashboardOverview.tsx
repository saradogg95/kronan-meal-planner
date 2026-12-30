"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface PlannedMeal { name: string; type: string; }
const PLAN_STORAGE_KEY = "maltidaplan.weekly-meal-plan";
const CHECKED_STORAGE_KEY = "maltidaplan.checked-shopping-items";

function todayKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function DashboardOverview() {
  const [todayMeals, setTodayMeals] = useState<PlannedMeal[]>([]);
  const [weekMealCount, setWeekMealCount] = useState(0);
  const [shoppingProgress, setShoppingProgress] = useState({ total: 0, completed: 0 });

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const saved = window.localStorage.getItem(PLAN_STORAGE_KEY);
      if (!saved) return;
      try {
        const plans = JSON.parse(saved) as Record<string, { meals?: PlannedMeal[] }>;
        setTodayMeals(plans[todayKey()]?.meals ?? []);
        setWeekMealCount(Object.values(plans).reduce((sum, day) => sum + (day.meals?.length ?? 0), 0));
        const skus = new Set<string>();
        for (const day of Object.values(plans)) {
          for (const meal of day.meals ?? []) {
            if (meal && "product" in meal && meal.product && typeof meal.product === "object" && "sku" in meal.product && typeof meal.product.sku === "string") skus.add(meal.product.sku);
            if (meal && "recipeItems" in meal && Array.isArray(meal.recipeItems)) {
              for (const item of meal.recipeItems) if (item?.product?.sku) skus.add(item.product.sku);
            }
          }
        }
        const savedChecked = window.localStorage.getItem(CHECKED_STORAGE_KEY);
        const checked = savedChecked ? new Set(JSON.parse(savedChecked) as string[]) : new Set<string>();
        setShoppingProgress({ total: skus.size, completed: Array.from(skus).filter((sku) => checked.has(sku)).length });
      } catch {
        setTodayMeals([]);
        setWeekMealCount(0);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <section className="mt-10 grid gap-4 lg:grid-cols-3">
      <div className="rounded-2xl border border-border-subtle bg-surface p-6 lg:col-span-2">
        <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Í dag</h2><p className="mt-1 text-sm text-secondary">Máltíðirnar sem eru á dagskrá í dag.</p></div><Link href="/meal-plan" className="text-sm font-medium text-accent-foreground hover:underline">Opna plan</Link></div>
        {todayMeals.length > 0 ? <div className="mt-4 space-y-2">{todayMeals.map((meal, index) => <div key={`${meal.name}-${index}`} className="rounded-xl bg-surface-muted p-3"><p className="text-[11px] uppercase tracking-wide text-accent-foreground">{meal.type}</p><p className="mt-1 text-sm font-semibold">{meal.name}</p></div>)}</div> : <p className="mt-5 text-sm text-muted">Engar máltíðir skráðar í dag.</p>}
      </div>
      <div className="rounded-2xl border border-border-subtle bg-surface p-6"><h2 className="text-xl font-semibold">Vikumatseðill</h2><p className="mt-1 text-sm text-secondary">{weekMealCount} {weekMealCount === 1 ? "máltíð" : "máltíðir"} skráðar.</p><div className="mt-5 flex flex-wrap gap-2"><Link href="/meal-plan" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background">Skipuleggja viku</Link><Link href="/shopping-list" className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-secondary hover:bg-surface-hover hover:text-foreground">Skoða innkaupalista</Link></div></div>
      <div className="rounded-2xl border border-border-subtle bg-surface p-6"><h2 className="text-xl font-semibold">Innkaupalisti</h2><p className="mt-1 text-sm text-secondary">{shoppingProgress.completed} af {shoppingProgress.total} vörum merktar sem keyptar.</p><div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-accent" style={{ width: `${shoppingProgress.total ? (shoppingProgress.completed / shoppingProgress.total) * 100 : 0}%` }} /></div><Link href="/shopping-list" className="mt-5 inline-block text-sm font-medium text-accent-foreground hover:underline">Opna innkaupalista →</Link></div>
    </section>
  );
}
