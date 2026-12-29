"use client";

import { useEffect, useMemo, useState } from "react";

import type { ExplorerProduct } from "@/lib/kronan/models";

type MealType = "Morgunmatur" | "Hádegismatur" | "Kvöldmatur" | "Millimál";

interface PlannedMeal {
  id: string;
  name: string;
  type: MealType;
  note: string;
  product?: ExplorerProduct;
  recipeToken?: string;
  recipeItems?: Array<{ quantity: number; product: ExplorerProduct }>;
}

interface DayPlan {
  date: string;
  meals: PlannedMeal[];
}

interface PendingRecipe {
  name: string;
  recipeToken?: string;
  items?: Array<{ quantity: number; product: ExplorerProduct }>;
}

const STORAGE_KEY = "maltidaplan.weekly-meal-plan";
const mealTypes: MealType[] = [
  "Morgunmatur",
  "Hádegismatur",
  "Kvöldmatur",
  "Millimál",
];
const dayNames = [
  "Mánudagur",
  "Þriðjudagur",
  "Miðvikudagur",
  "Fimmtudagur",
  "Föstudagur",
  "Laugardagur",
  "Sunnudagur",
];
const monthNames = [
  "janúar",
  "febrúar",
  "mars",
  "apríl",
  "maí",
  "júní",
  "júlí",
  "ágúst",
  "september",
  "október",
  "nóvember",
  "desember",
];

function getMonday(date: Date) {
  const result = new Date(date);
  const day = result.getDay();
  const difference = day === 0 ? -6 : 1 - day;
  result.setDate(result.getDate() + difference);
  result.setHours(0, 0, 0, 0);
  return result;
}

function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatDate(date: Date) {
  return `${date.getDate()}. ${monthNames[date.getMonth()]}`;
}

function shiftWeek(date: Date, weeks: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + weeks * 7);
  return result;
}

export default function MealPlanner() {
  const [weekStart, setWeekStart] = useState<Date | null>(null);
  const [plans, setPlans] = useState<Record<string, DayPlan>>({});
  const [selectedDate, setSelectedDate] = useState("");
  const [mealType, setMealType] = useState<MealType>("Kvöldmatur");
  const [mealName, setMealName] = useState("");
  const [note, setNote] = useState("");
  const [pendingProduct, setPendingProduct] = useState<ExplorerProduct | null>(null);
  const [pendingRecipe, setPendingRecipe] = useState<PendingRecipe | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const monday = getMonday(new Date());
      setWeekStart(monday);
      setSelectedDate(toDateKey(monday));

      const pending = window.localStorage.getItem("maltidaplan.pending-meal-product");
      if (pending) {
        try {
          const product = JSON.parse(pending) as ExplorerProduct;
          setPendingProduct(product);
          setMealName(product.name);
        } catch {
          // Ignore malformed hand-off data and continue loading the planner.
        }
        window.localStorage.removeItem("maltidaplan.pending-meal-product");
      }

      const pendingRecipe = window.localStorage.getItem("maltidaplan.pending-meal-recipe");
      if (pendingRecipe) {
        try {
          const recipe = JSON.parse(pendingRecipe) as {
            name?: string;
            recipeToken?: string;
            items?: Array<{ quantity: number; product: ExplorerProduct }>;
          };
          if (recipe.name) {
            setMealName(recipe.name);
            setPendingRecipe({
              name: recipe.name,
              recipeToken: recipe.recipeToken,
              items: recipe.items,
            });
          }
        } catch {
          // Ignore malformed hand-off data and continue loading the planner.
        }
        window.localStorage.removeItem("maltidaplan.pending-meal-recipe");
      }

      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;

      try {
        setPlans(JSON.parse(saved) as Record<string, DayPlan>);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (weekStart) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
    }
  }, [plans, weekStart]);

  useEffect(() => {
    function handleRecipeAdd(event: Event) {
      const detail = (event as CustomEvent<{ name?: string }>).detail;
      if (!detail?.name || !selectedDate) return;

      const meal: PlannedMeal = {
        id: `${selectedDate}-${Date.now()}`,
        name: detail.name,
        type: "Kvöldmatur",
        note: "Bætt við úr uppskriftum",
      };

      setPlans((current) => ({
        ...current,
        [selectedDate]: {
          date: selectedDate,
          meals: [...(current[selectedDate]?.meals ?? []), meal],
        },
      }));
      document.getElementById("vikumatseðill")?.scrollIntoView({ behavior: "smooth" });
    }

    window.addEventListener("maltidaplan:add-recipe", handleRecipeAdd);
    return () => window.removeEventListener("maltidaplan:add-recipe", handleRecipeAdd);
  }, [selectedDate]);

  const days = useMemo(() => {
    if (!weekStart) return [];

    return dayNames.map((name, index) => {
      const date = new Date(weekStart);
      date.setDate(date.getDate() + index);
      const key = toDateKey(date);
      return {
        name,
        date,
        key,
        plan: plans[key] ?? { date: key, meals: [] },
      };
    });
  }, [plans, weekStart]);

  function addMeal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = mealName.trim();
    if (!trimmedName || !selectedDate) return;

    const meal: PlannedMeal = {
      id: `${selectedDate}-${Date.now()}`,
      name: trimmedName,
      type: mealType,
      note: note.trim(),
      product: pendingProduct ?? undefined,
      recipeToken: pendingRecipe?.recipeToken,
      recipeItems: pendingRecipe?.items,
    };

    setPlans((current) => ({
      ...current,
      [selectedDate]: {
        date: selectedDate,
        meals: [...(current[selectedDate]?.meals ?? []), meal],
      },
    }));
    setMealName("");
    setNote("");
    setPendingProduct(null);
    setPendingRecipe(null);
  }

  function removeMeal(date: string, mealId: string) {
    setPlans((current) => ({
      ...current,
      [date]: {
        date,
        meals: (current[date]?.meals ?? []).filter(
          (meal) => meal.id !== mealId
        ),
      },
    }));
  }

  function showWeek(nextWeekStart: Date) {
    setWeekStart(nextWeekStart);
    setSelectedDate(toDateKey(nextWeekStart));
  }

  function showCurrentWeek() {
    const currentMonday = getMonday(new Date());
    showWeek(currentMonday);
  }

  if (!weekStart) {
    return (
      <section className="rounded-2xl border border-border-subtle bg-surface p-6">
        <p className="text-sm text-secondary">Hleð vikumatseðli...</p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Vikumatseðill</h2>
        <p className="mt-1 text-sm text-secondary">
          Skipuleggðu máltíðir vikunnar og bættu við hugmyndum eftir þörfum.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface p-3">
        <button
          type="button"
          onClick={() => showWeek(shiftWeek(weekStart, -1))}
          className="rounded-lg border border-border px-3 py-2 text-sm text-secondary hover:bg-surface-hover hover:text-foreground"
        >
          ← Fyrri vika
        </button>
        <p className="text-sm font-semibold text-foreground">
          {formatDate(weekStart)} – {formatDate(shiftWeek(weekStart, 6))}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={showCurrentWeek}
            className="rounded-lg border border-accent-border px-3 py-2 text-sm text-accent-foreground hover:bg-accent-surface"
          >
            Í þessari viku
          </button>
          <button
            type="button"
            onClick={() => showWeek(shiftWeek(weekStart, 1))}
            className="rounded-lg border border-border px-3 py-2 text-sm text-secondary hover:bg-surface-hover hover:text-foreground"
          >
            Næsta vika →
          </button>
        </div>
      </div>

      <form
        onSubmit={addMeal}
        className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.5fr_auto]">
          <label className="text-sm text-secondary">
            Dagur
            <select
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none focus:border-accent"
            >
              {days.map((day) => (
                <option key={day.key} value={day.key}>
                  {day.name} · {formatDate(day.date)}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm text-secondary">
            Tegund
            <select
              value={mealType}
              onChange={(event) => setMealType(event.target.value as MealType)}
              className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none focus:border-accent"
            >
              {mealTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>

          <label className="text-sm text-secondary">
            Heiti máltíðar
            <input
              value={mealName}
              onChange={(event) => setMealName(event.target.value)}
              placeholder="Til dæmis: Ofnbakaður lax"
              className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none placeholder:text-muted focus:border-accent"
              required
            />
          </label>

          {pendingProduct && (
            <p className="self-end text-xs text-accent-foreground">
              Vara valin úr vöruleit: {pendingProduct.name}
            </p>
          )}

          <button
            type="submit"
            className="self-end rounded-lg bg-accent px-4 py-2 font-medium text-background hover:bg-accent-foreground"
          >
            Bæta við
          </button>
        </div>

        <label className="mt-3 block text-sm text-secondary">
          Athugasemd (valfrjálst)
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Til dæmis: Undirbúa kvöldið áður"
            className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none placeholder:text-muted focus:border-accent"
          />
        </label>
      </form>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {days.map((day) => (
          <article
            key={day.key}
            className="min-h-52 rounded-2xl border border-border-subtle bg-surface p-4"
          >
            <button
              type="button"
              onClick={() => setSelectedDate(day.key)}
              className={`w-full text-left ${
                selectedDate === day.key ? "text-accent-foreground" : "text-foreground"
              }`}
            >
              <h3 className="font-semibold">{day.name}</h3>
              <p className="mt-1 text-xs text-muted">{formatDate(day.date)}</p>
            </button>

            <div className="mt-4 space-y-2">
              {day.plan.meals.length === 0 ? (
                <p className="text-sm text-muted">Engin máltíð skráð.</p>
              ) : (
                day.plan.meals.map((meal) => (
                  <div
                    key={meal.id}
                    className="rounded-xl border border-border-subtle bg-surface-muted p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wide text-accent-foreground">
                          {meal.type}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-foreground">
                          {meal.name}
                        </p>
                        {meal.product && (
                          <p className="mt-1 text-xs text-secondary">
                            Vara · SKU {meal.product.sku}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMeal(day.key, meal.id)}
                        className="text-xs text-muted hover:text-danger"
                        aria-label={`Fjarlægja ${meal.name}`}
                      >
                        Fjarlægja
                      </button>
                    </div>
                    {meal.note && (
                      <p className="mt-2 text-xs text-secondary">{meal.note}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
