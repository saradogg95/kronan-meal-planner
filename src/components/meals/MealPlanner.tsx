"use client";

import { useEffect, useMemo, useState } from "react";

import type { ExplorerProduct } from "@/lib/kronan/models";
import { findExcludedIngredient } from "@/lib/kronan/ingredient-filter";
import MealNutritionSummary from "./MealNutritionSummary";
import MealCostSummary from "./MealCostSummary";

type MealType = "Morgunmatur" | "Hádegismatur" | "Kvöldmatur" | "Millimál";

interface PlannedMeal {
  id: string;
  name: string;
  type: MealType;
  note: string;
  servings: number;
  locked?: boolean;
  awayFromHome?: boolean;
  intentionallyUnplanned?: boolean;
  prepAhead?: boolean;
  prepDate?: string;
  product?: ExplorerProduct;
  recipeToken?: string;
  recipeItems?: Array<{ quantity: number; product: ExplorerProduct }>;
}

interface DayPlan {
  date: string;
  meals: PlannedMeal[];
}

interface MealPlanTemplate {
  id: string;
  name: string;
  mealsByDay: PlannedMeal[][];
}

interface PendingRecipe {
  name: string;
  recipeToken?: string;
  items?: Array<{ quantity: number; product: ExplorerProduct }>;
}

const STORAGE_KEY = "maltidaplan.weekly-meal-plan";
const TEMPLATES_STORAGE_KEY = "maltidaplan.meal-plan-templates";
const MEAL_TYPES_STORAGE_KEY = "maltidaplan.meal-types";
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
  const [servings, setServings] = useState("1");
  const [awayFromHome, setAwayFromHome] = useState(false);
  const [intentionallyUnplanned, setIntentionallyUnplanned] = useState(false);
  const [prepAhead, setPrepAhead] = useState(false);
  const [prepDate, setPrepDate] = useState("");
  const [editingMeal, setEditingMeal] = useState<{ date: string; id: string } | null>(null);
  const [pendingProduct, setPendingProduct] = useState<ExplorerProduct | null>(null);
  const [pendingRecipe, setPendingRecipe] = useState<PendingRecipe | null>(null);
  const [templates, setTemplates] = useState<MealPlanTemplate[]>([]);
  const [customMealTypes, setCustomMealTypes] = useState<string[]>([]);
  const [ingredientWarnings, setIngredientWarnings] = useState<Record<string, string>>({});
  const [unknownIngredientSkus, setUnknownIngredientSkus] = useState<Record<string, boolean>>({});
  const [ingredientPreferencesVersion, setIngredientPreferencesVersion] = useState(0);

  useEffect(() => {
    function handleIngredientPreferencesChange() {
      setIngredientPreferencesVersion((current) => current + 1);
    }

    window.addEventListener("maltidaplan:ingredient-preferences-changed", handleIngredientPreferencesChange);
    return () => window.removeEventListener("maltidaplan:ingredient-preferences-changed", handleIngredientPreferencesChange);
  }, []);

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
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as Record<string, DayPlan>;
          setPlans(Object.fromEntries(
            Object.entries(parsed).map(([date, day]) => [
              date,
              {
                ...day,
                meals: (day.meals ?? []).map((meal) => ({ ...meal, servings: meal.servings ?? 1 })),
              },
            ])
          ));
        } catch {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      }

      const savedTemplates = window.localStorage.getItem(TEMPLATES_STORAGE_KEY);
      if (savedTemplates) {
        try {
          setTemplates(JSON.parse(savedTemplates) as MealPlanTemplate[]);
        } catch {
          window.localStorage.removeItem(TEMPLATES_STORAGE_KEY);
        }
      }

      const savedMealTypes = window.localStorage.getItem(MEAL_TYPES_STORAGE_KEY);
      if (savedMealTypes) {
        try {
          setCustomMealTypes(JSON.parse(savedMealTypes) as string[]);
        } catch {
          window.localStorage.removeItem(MEAL_TYPES_STORAGE_KEY);
        }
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
    if (weekStart) {
      window.localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    }
  }, [templates, weekStart]);

  useEffect(() => {
    if (weekStart) window.localStorage.setItem(MEAL_TYPES_STORAGE_KEY, JSON.stringify(customMealTypes));
  }, [customMealTypes, weekStart]);

  useEffect(() => {
    function handleRecipeAdd(event: Event) {
      const detail = (event as CustomEvent<{ name?: string }>).detail;
      if (!detail?.name || !selectedDate) return;

      const meal: PlannedMeal = {
        id: `${selectedDate}-${Date.now()}`,
        name: detail.name,
        type: "Kvöldmatur",
        note: "Bætt við úr uppskriftum",
        servings: 1,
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

  const nutritionDays = useMemo(() => days.map((day) => ({
    name: day.name,
    products: day.plan.meals.flatMap((meal) => [
      ...(meal.product ? [{ sku: meal.product.sku, name: meal.product.name }] : []),
      ...(meal.recipeItems ?? []).map((item) => ({ sku: item.product.sku, name: item.product.name })),
    ]).filter((product, index, all) => all.findIndex((candidate) => candidate.sku === product.sku) === index),
  })), [days]);

  useEffect(() => {
    const saved = window.localStorage.getItem("maltidaplan.excluded-ingredients");
    let exclusions: string[] = [];
    if (saved) {
      try {
        exclusions = JSON.parse(saved) as string[];
      } catch {
        exclusions = [];
      }
    }

    const skus = Array.from(new Set(days.flatMap((day) => day.plan.meals.flatMap((meal) => [
      ...(meal.product ? [meal.product.sku] : []),
      ...(meal.recipeItems ?? []).map((item) => item.product.sku),
    ])))).slice(0, 100);

    if (skus.length === 0) {
      return;
    }

    const controller = new AbortController();
    void fetch("/api/kronan/products/details", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skus }),
      signal: controller.signal,
      cache: "no-store",
    }).then(async (response) => {
      if (!response.ok) return;
      const details = await response.json() as Record<string, { description?: string | null } | null>;
      const warnings: Record<string, string> = {};
      const unknown: Record<string, boolean> = {};
      for (const sku of skus) {
        const description = details[sku]?.description;
        if (!description?.trim()) unknown[sku] = true;
        const match = exclusions.length > 0
          ? findExcludedIngredient(description, exclusions)
          : null;
        if (match) warnings[sku] = match;
      }
      if (!controller.signal.aborted) {
        setIngredientWarnings(warnings);
        setUnknownIngredientSkus(unknown);
      }
    }).catch(() => undefined);

    return () => controller.abort();
  }, [days, ingredientPreferencesVersion]);

  function getMealIngredientWarnings(meal: PlannedMeal) {
    return Array.from(new Set([
      ...(meal.product ? [ingredientWarnings[meal.product.sku]] : []),
      ...(meal.recipeItems ?? []).map((item) => ingredientWarnings[item.product.sku]),
    ].filter((warning): warning is string => Boolean(warning))));
  }

  function getMealUnknownIngredients(meal: PlannedMeal) {
    return Array.from(new Set([
      ...(meal.product && unknownIngredientSkus[meal.product.sku] ? [meal.product.name] : []),
      ...(meal.recipeItems ?? [])
        .filter((item) => unknownIngredientSkus[item.product.sku])
        .map((item) => item.product.name),
    ]));
  }

  const ingredientConflictSummary = days.flatMap((day) => day.plan.meals.flatMap((meal) => {
    const warnings = getMealIngredientWarnings(meal);
    const unknownIngredients = getMealUnknownIngredients(meal);
    return warnings.length > 0 || unknownIngredients.length > 0
      ? [{ day: day.name, meal: meal.name, warnings, unknownIngredients }]
      : [];
  }));

  function addMeal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = mealName.trim();
    if (!trimmedName || !selectedDate) return;
    const parsedServings = Number(servings);
    if (!Number.isInteger(parsedServings) || parsedServings < 1 || parsedServings > 100) return;

    if (editingMeal) {
      setPlans((current) => ({
        ...current,
        [editingMeal.date]: {
          date: editingMeal.date,
          meals: (current[editingMeal.date]?.meals ?? []).map((meal) => meal.id === editingMeal.id
            ? { ...meal, name: trimmedName, type: mealType, note: note.trim(), servings: parsedServings, awayFromHome, intentionallyUnplanned, prepAhead, prepDate: prepAhead ? prepDate : undefined }
            : meal),
        },
      }));
      setEditingMeal(null);
      setMealName("");
      setNote("");
      setServings("1");
      setAwayFromHome(false);
      setIntentionallyUnplanned(false);
      setPrepAhead(false);
      setPrepDate("");
      return;
    }

    const meal: PlannedMeal = {
      id: `${selectedDate}-${Date.now()}`,
      name: trimmedName,
      type: mealType,
      note: note.trim(),
      servings: parsedServings,
      awayFromHome,
      intentionallyUnplanned,
      prepAhead,
      prepDate: prepAhead ? prepDate : undefined,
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
    setServings("1");
    setPendingProduct(null);
    setPendingRecipe(null);
    setAwayFromHome(false);
    setIntentionallyUnplanned(false);
    setPrepAhead(false);
    setPrepDate("");
  }

  function removeMeal(date: string, mealId: string) {
    setPlans((current) => ({
      ...current,
      [date]: {
        date,
        meals: (current[date]?.meals ?? []).filter(
          (meal) => meal.id !== mealId || meal.locked
        ),
      },
    }));
  }

  function startEditingMeal(date: string, meal: PlannedMeal) {
    if (meal.locked) return;
    setSelectedDate(date);
    setEditingMeal({ date, id: meal.id });
    setMealType(meal.type);
    setMealName(meal.name);
    setNote(meal.note);
    setServings(String(meal.servings ?? 1));
    setAwayFromHome(Boolean(meal.awayFromHome));
    setIntentionallyUnplanned(Boolean(meal.intentionallyUnplanned));
    setPrepAhead(Boolean(meal.prepAhead));
    setPrepDate(meal.prepDate ?? "");
    document.getElementById("meal-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function cancelEditingMeal() {
    setEditingMeal(null);
    setMealName("");
    setNote("");
    setServings("1");
    setAwayFromHome(false);
    setIntentionallyUnplanned(false);
    setPrepAhead(false);
    setPrepDate("");
  }

  function addMealType() {
    const value = window.prompt("Hvað á nýja máltíðartegundin að heita?")?.trim();
    if (!value || [...mealTypes, ...customMealTypes].some((type) => type.toLocaleLowerCase("is-IS") === value.toLocaleLowerCase("is-IS"))) return;
    setCustomMealTypes((current) => [...current, value]);
    setMealType(value as MealType);
  }

  function removeMealType() {
    if (!customMealTypes.includes(mealType)) return;
    setCustomMealTypes((current) => current.filter((type) => type !== mealType));
    setMealType(mealTypes[0]);
  }

  function duplicateMeal(date: string, mealId: string) {
    setPlans((current) => {
      const original = current[date]?.meals.find((meal) => meal.id === mealId);
      if (!original) return current;
      return {
        ...current,
        [date]: {
          date,
          meals: [...(current[date]?.meals ?? []), { ...original, id: `${date}-${Date.now()}` }],
        },
      };
    });
  }

  function moveMeal(fromDate: string, toDate: string, mealId: string) {
    if (fromDate === toDate) return;
    setPlans((current) => {
      const meal = current[fromDate]?.meals.find((item) => item.id === mealId);
      if (!meal || meal.locked) return current;
      return {
        ...current,
        [fromDate]: {
          date: fromDate,
          meals: (current[fromDate]?.meals ?? []).filter((item) => item.id !== mealId),
        },
        [toDate]: {
          date: toDate,
          meals: [...(current[toDate]?.meals ?? []), meal],
        },
      };
    });
  }

  function copyMeal(fromDate: string, toDate: string, mealId: string) {
    if (fromDate === toDate) return;
    setPlans((current) => {
      const meal = current[fromDate]?.meals.find((item) => item.id === mealId);
      if (!meal) return current;
      return {
        ...current,
        [toDate]: {
          date: toDate,
          meals: [...(current[toDate]?.meals ?? []), { ...meal, id: `${toDate}-${Date.now()}` }],
        },
      };
    });
  }

  function toggleMealLock(date: string, mealId: string) {
    setPlans((current) => ({
      ...current,
      [date]: {
        date,
        meals: (current[date]?.meals ?? []).map((meal) => (
          meal.id === mealId ? { ...meal, locked: !meal.locked } : meal
        )),
      },
    }));
  }

  function duplicateDay(fromDate: string, toDate: string) {
    if (fromDate === toDate) return;
    const source = days.find((day) => day.key === fromDate);
    if (!source || source.plan.meals.length === 0) return;

    if (!window.confirm("Viltu afrita allar máltíðir dagsins á valinn dag?")) return;
    setPlans((current) => ({
      ...current,
      [toDate]: {
        date: toDate,
        meals: [
          ...(current[toDate]?.meals ?? []),
          ...source.plan.meals.map((meal, index) => ({
            ...meal,
            id: `${toDate}-${Date.now()}-${index}`,
          })),
        ],
      },
    }));
  }

  function clearWeek() {
    if (!window.confirm("Viltu hreinsa allar máltíðir þessarar viku?")) return;
    const weekKeys = new Set(days.map((day) => day.key));
    setPlans((current) => Object.fromEntries(
      Object.entries(current)
        .map(([date, day]) => weekKeys.has(date)
          ? [date, { ...day, meals: day.meals.filter((meal) => meal.locked) }] as const
          : [date, day] as const)
        .filter(([, day]) => day.meals.length > 0)
    ));
  }

  function clearSelectedDay() {
    if (!selectedDate || !(plans[selectedDate]?.meals?.length)) return;
    if (!window.confirm("Viltu hreinsa allar máltíðir valins dags?")) return;
    setPlans((current) => {
      const remaining = (current[selectedDate]?.meals ?? []).filter((meal) => meal.locked);
      if (remaining.length === 0) {
        const next = { ...current };
        delete next[selectedDate];
        return next;
      }
      return { ...current, [selectedDate]: { date: selectedDate, meals: remaining } };
    });
  }

  function duplicateWeek() {
    if (!window.confirm("Viltu afrita allar máltíðir þessarar viku yfir í næstu viku?")) return;
    setPlans((current) => {
      const copied = { ...current };
      for (const day of days) {
        const targetDate = toDateKey(shiftWeek(day.date, 1));
        const meals = day.plan.meals.map((meal, index) => ({
          ...meal,
          id: `${targetDate}-${Date.now()}-${index}`,
        }));
        copied[targetDate] = { date: targetDate, meals };
      }
      return copied;
    });
  }

  function saveTemplate() {
    const mealsByDay = days.map((day) => day.plan.meals);
    if (!mealsByDay.some((meals) => meals.length > 0)) return;
    const name = window.prompt("Hvað á vikumatseðilssniðmátið að heita?")?.trim();
    if (!name) return;

    setTemplates((current) => [
      ...current,
      { id: `template-${Date.now()}`, name, mealsByDay },
    ]);
  }

  function applyTemplate(templateId: string) {
    const template = templates.find((item) => item.id === templateId);
    if (!template) return;
    if (!window.confirm("Viltu setja þetta sniðmát inn í núverandi viku? Fyrirliggjandi máltíðir verða fjarlægðar.")) return;

    setPlans((current) => {
      const weekKeys = new Set(days.map((day) => day.key));
      const next = Object.fromEntries(
        Object.entries(current).filter(([date]) => !weekKeys.has(date))
      );
      days.forEach((day, index) => {
        next[day.key] = {
          date: day.key,
          meals: (template.mealsByDay[index] ?? []).map((meal, mealIndex) => ({
            ...meal,
            id: `${day.key}-${Date.now()}-${mealIndex}`,
          })),
        };
      });
      return next;
    });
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
            onClick={clearWeek}
            className="rounded-lg border border-danger-border px-3 py-2 text-sm text-danger hover:bg-danger-surface"
          >
            Hreinsa viku
          </button>
          <button
            type="button"
            onClick={duplicateWeek}
            className="rounded-lg border border-border px-3 py-2 text-sm text-secondary hover:bg-surface-hover hover:text-foreground"
          >
            Afrita í næstu viku
          </button>
          <button
            type="button"
            onClick={saveTemplate}
            disabled={!days.some((day) => day.plan.meals.length > 0)}
            className="rounded-lg border border-border px-3 py-2 text-sm text-secondary hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            Vista sniðmát
          </button>
          {templates.length > 0 && (
            <label className="flex items-center gap-2 text-sm text-secondary">
              Sniðmát
              <select
                defaultValue=""
                onChange={(event) => {
                  if (event.target.value) applyTemplate(event.target.value);
                }}
                className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground"
                aria-label="Velja vikumatseðilssniðmát"
              >
                <option value="">Velja sniðmát</option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>{template.name}</option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            onClick={clearSelectedDay}
            disabled={!plans[selectedDate]?.meals?.length}
            className="rounded-lg border border-danger-border px-3 py-2 text-sm text-danger hover:bg-danger-surface disabled:cursor-not-allowed disabled:opacity-40"
          >
            Hreinsa valinn dag
          </button>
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
        id="meal-form"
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
            <div className="mt-1 flex gap-2">
              <select
                value={mealType}
                onChange={(event) => setMealType(event.target.value as MealType)}
                className="min-w-0 flex-1 rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none focus:border-accent"
              >
                {[...mealTypes, ...customMealTypes].map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
              <button type="button" onClick={addMealType} className="rounded-lg border border-border px-3 py-2 text-secondary hover:bg-surface-hover hover:text-foreground" aria-label="Bæta við máltíðartegund">+</button>
              {customMealTypes.includes(mealType) && <button type="button" onClick={removeMealType} className="rounded-lg border border-danger-border px-3 py-2 text-danger hover:bg-danger-surface" aria-label={`Fjarlægja máltíðartegund ${mealType}`}>×</button>}
            </div>
          </label>

          <label className="text-sm text-secondary">
            Fjöldi skammta
            <input
              type="number"
              min="1"
              max="100"
              value={servings}
              onChange={(event) => setServings(event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none focus:border-accent"
            />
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
            {editingMeal ? "Vista breytingar" : "Bæta við"}
          </button>
          {editingMeal && <button type="button" onClick={cancelEditingMeal} className="self-end rounded-lg border border-border px-4 py-2 text-sm text-secondary hover:bg-surface-hover hover:text-foreground">Hætta við</button>}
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
        <label className="mt-3 flex items-center gap-2 text-sm text-secondary">
          <input type="checkbox" checked={awayFromHome} onChange={(event) => setAwayFromHome(event.target.checked)} className="h-4 w-4 accent-emerald-500" />
          Borðað utan heimilis
        </label>
        <label className="mt-3 flex items-center gap-2 text-sm text-secondary">
          <input type="checkbox" checked={intentionallyUnplanned} onChange={(event) => setIntentionallyUnplanned(event.target.checked)} className="h-4 w-4 accent-emerald-500" />
          Vísvitandi óskipulagt
        </label>
        <label className="mt-3 flex items-center gap-2 text-sm text-secondary">
          <input type="checkbox" checked={prepAhead} onChange={(event) => setPrepAhead(event.target.checked)} className="h-4 w-4 accent-emerald-500" />
          Hentar til undirbúnings fyrirfram
        </label>
        {prepAhead && (
          <label className="mt-3 block text-sm text-secondary">
            Undirbúningsdagur
            <select value={prepDate} onChange={(event) => setPrepDate(event.target.value)} className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground">
              <option value="">Velja dag síðar</option>
              {days.map((day) => <option key={day.key} value={day.key}>{day.name} · {formatDate(day.date)}</option>)}
            </select>
          </label>
        )}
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
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">{day.name}</h3>
                {toDateKey(day.date) === toDateKey(new Date()) && (
                  <span className="rounded-full bg-accent-surface px-2 py-1 text-[10px] font-semibold text-accent-foreground">Í dag</span>
                )}
              </div>
              <p className="mt-1 text-xs text-muted">{formatDate(day.date)}</p>
            </button>

            <label className="mt-3 flex items-center gap-2 text-xs text-secondary">
              Afrita dag til
              <select
                defaultValue=""
                disabled={day.plan.meals.length === 0}
                onChange={(event) => {
                  if (event.target.value) duplicateDay(day.key, event.target.value);
                }}
                className="min-w-0 flex-1 rounded border border-border bg-surface-muted px-2 py-1 text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                aria-label={`Afrita ${day.name} á annan dag`}
              >
                <option value="">Velja dag</option>
                {days.filter((target) => target.key !== day.key).map((target) => (
                  <option key={target.key} value={target.key}>{target.name}</option>
                ))}
              </select>
            </label>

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
                        <p className="mt-1 text-xs text-secondary">
                          {meal.servings} {meal.servings === 1 ? "skammtur" : "skammtar"}
                        </p>
                        {meal.awayFromHome && <p className="mt-1 text-xs font-medium text-warning">Utan heimilis</p>}
                        {meal.intentionallyUnplanned && <p className="mt-1 text-xs font-medium text-secondary">Óskipulagt</p>}
                        {meal.prepAhead && <p className="mt-1 text-xs font-medium text-accent-foreground">Undirbúa fyrirfram · {meal.servings} {meal.servings === 1 ? "skammt" : "skammta"}</p>}
                        {meal.prepAhead && meal.prepDate && <p className="mt-1 text-xs text-secondary">Undirbúningsdagur: {days.find((candidate) => candidate.key === meal.prepDate)?.name ?? meal.prepDate}</p>}
                        {meal.product && (
                          <p className="mt-1 text-xs text-secondary">
                            Vara · SKU {meal.product.sku}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => startEditingMeal(day.key, meal)}
                        disabled={meal.locked}
                        className="text-xs text-accent-foreground hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Breyta
                      </button>
                      <button
                        type="button"
                        onClick={() => removeMeal(day.key, meal.id)}
                        disabled={meal.locked}
                        className="text-xs text-muted hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label={`Fjarlægja ${meal.name}`}
                      >
                        Fjarlægja
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => duplicateMeal(day.key, meal.id)}
                        className="text-xs text-accent-foreground hover:underline"
                      >
                        Afrita
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleMealLock(day.key, meal.id)}
                        className="text-xs text-accent-foreground hover:underline"
                        aria-label={meal.locked ? `Opna ${meal.name}` : `Læsa ${meal.name}`}
                      >
                        {meal.locked ? "Opna" : "Læsa"}
                      </button>
                      <label className="flex items-center gap-2 text-xs text-secondary">
                        Færa til
                        <select
                          defaultValue=""
                          disabled={meal.locked}
                          onChange={(event) => {
                            if (event.target.value) moveMeal(day.key, event.target.value, meal.id);
                          }}
                          className="rounded border border-border bg-surface px-2 py-1 text-foreground"
                          aria-label={`Færa ${meal.name} á annan dag`}
                        >
                          <option value="">Velja dag</option>
                          {days.filter((target) => target.key !== day.key).map((target) => (
                            <option key={target.key} value={target.key}>{target.name}</option>
                          ))}
                        </select>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-secondary">
                        Afrita til
                        <select
                          defaultValue=""
                          onChange={(event) => {
                            if (event.target.value) copyMeal(day.key, event.target.value, meal.id);
                          }}
                          className="rounded border border-border bg-surface px-2 py-1 text-foreground"
                          aria-label={`Afrita ${meal.name} á annan dag`}
                        >
                          <option value="">Velja dag</option>
                          {days.filter((target) => target.key !== day.key).map((target) => (
                            <option key={target.key} value={target.key}>{target.name}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {meal.locked && (
                      <p className="mt-2 text-xs text-warning">Læst máltíð</p>
                    )}
                    {getMealIngredientWarnings(meal).map((warning) => (
                      <p key={warning} className="mt-2 text-xs font-medium text-danger">
                        Inniheldur útilokað hráefni: {warning}
                      </p>
                    ))}
                    {getMealUnknownIngredients(meal).length > 0 && (
                      <p className="mt-2 text-xs font-medium text-warning">
                        Innihald óþekkt fyrir: {getMealUnknownIngredients(meal).join(", ")}
                      </p>
                    )}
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

      {ingredientConflictSummary.length > 0 && (
        <section className="rounded-2xl border border-danger-border bg-danger-surface p-4" aria-labelledby="ingredient-conflicts-heading">
          <h3 id="ingredient-conflicts-heading" className="font-semibold text-danger">
            Hráefnaárekstrar í vikunni
          </h3>
          <p className="mt-1 text-sm text-secondary">
            Farðu yfir þessar máltíðir áður en þú staðfestir vikumatseðilinn.
          </p>
          <ul className="mt-3 space-y-2 text-sm text-foreground">
            {ingredientConflictSummary.map((item) => (
              <li key={`${item.day}-${item.meal}`}>
                <span className="font-medium">{item.day} · {item.meal}:</span>{" "}
                {item.warnings.length > 0 && `Útilokað: ${item.warnings.join(", ")}`}
                {item.warnings.length > 0 && item.unknownIngredients.length > 0 ? " · " : ""}
                {item.unknownIngredients.length > 0 && `Innihald óþekkt fyrir: ${item.unknownIngredients.join(", ")}`}
              </li>
            ))}
          </ul>
        </section>
      )}

      <MealNutritionSummary days={nutritionDays} />
      <MealCostSummary days={days.map((day) => ({ name: day.name, meals: day.plan.meals }))} />
    </section>
  );
}
