"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useCart } from "@/components/cart/CartProvider";
import type { ExplorerProduct } from "@/lib/kronan/models";
import { formatPrice } from "@/lib/formatters";
import { findExcludedIngredient } from "@/lib/kronan/ingredient-filter";

interface PlannedMeal {
  servings?: number;
  product?: ExplorerProduct;
  recipeItems?: Array<{ quantity: number; product: ExplorerProduct }>;
}

interface ShoppingItem {
  product: ExplorerProduct;
  quantity: number;
}

interface ManualItem {
  id: string;
  name: string;
  quantity: number;
  note: string;
}

interface SavedShoppingList {
  id: string;
  name: string;
  createdAt: string;
  items: ShoppingItem[];
  manualItems: ManualItem[];
  checkedKeys?: string[];
}

const STORAGE_KEY = "maltidaplan.weekly-meal-plan";
const MANUAL_STORAGE_KEY = "maltidaplan.manual-shopping-items";
const CHECKED_STORAGE_KEY = "maltidaplan.checked-shopping-items";
const BUDGET_STORAGE_KEY = "maltidaplan.shopping-budget";
const SAVED_LISTS_STORAGE_KEY = "maltidaplan.saved-shopping-lists";
const EXCLUDED_INGREDIENTS_STORAGE_KEY = "maltidaplan.excluded-ingredients";
const QUANTITY_OVERRIDES_STORAGE_KEY = "maltidaplan.shopping-quantity-overrides";
const HIDE_COMPLETED_STORAGE_KEY = "maltidaplan.hide-completed-shopping-items";

function getShoppingItems(value: unknown, fromDate = "", toDate = ""): ShoppingItem[] {
  if (!value || typeof value !== "object") return [];

  const grouped = new Map<string, ShoppingItem>();
  for (const [date, day] of Object.entries(value as Record<string, { meals?: PlannedMeal[] }>)) {
    if ((fromDate && date < fromDate) || (toDate && date > toDate)) continue;
    if (!day || !Array.isArray(day.meals)) continue;
    for (const meal of day.meals) {
      const product = meal?.product;
      if (product?.sku && product.name) {
        const mealQuantity = meal.servings ?? 1;
        const existing = grouped.get(product.sku);
        if (existing) {
          existing.quantity += mealQuantity;
        } else {
          grouped.set(product.sku, { product, quantity: mealQuantity });
        }
      }
      for (const recipeItem of meal?.recipeItems ?? []) {
        const recipeProduct = recipeItem.product;
        if (!recipeProduct?.sku || !recipeProduct.name || recipeItem.quantity <= 0) continue;
        const existing = grouped.get(recipeProduct.sku);
        if (existing) {
          existing.quantity += recipeItem.quantity * (meal.servings ?? 1);
        } else {
          grouped.set(recipeProduct.sku, { product: recipeProduct, quantity: recipeItem.quantity * (meal.servings ?? 1) });
        }
      }
    }
  }

  return Array.from(grouped.values());
}

export default function ShoppingList() {
  const { addProduct } = useCart();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [weeklyPlan, setWeeklyPlan] = useState<Record<string, { meals?: PlannedMeal[] }>>({});
  const [quantityOverrides, setQuantityOverrides] = useState<Record<string, number>>({});
  const [manualItems, setManualItems] = useState<ManualItem[]>([]);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [manualName, setManualName] = useState("");
  const [manualQuantity, setManualQuantity] = useState("1");
  const [manualNote, setManualNote] = useState("");
  const [budget, setBudget] = useState("");
  const [copied, setCopied] = useState(false);
  const [hideCompleted, setHideCompleted] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);
  const [syncingKronan, setSyncingKronan] = useState(false);
  const [savedLists, setSavedLists] = useState<SavedShoppingList[]>([]);
  const [listName, setListName] = useState("");
  const [ingredientWarnings, setIngredientWarnings] = useState<Record<string, string>>({});
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [shoppingSearch, setShoppingSearch] = useState("");
  const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          setWeeklyPlan(JSON.parse(saved) as Record<string, { meals?: PlannedMeal[] }>);
        } catch {
          setWeeklyPlan({});
        }
      }
      const savedManual = window.localStorage.getItem(MANUAL_STORAGE_KEY);
      if (savedManual) {
        try {
          setManualItems(JSON.parse(savedManual) as ManualItem[]);
        } catch {
          window.localStorage.removeItem(MANUAL_STORAGE_KEY);
        }
      }
      const savedChecked = window.localStorage.getItem(CHECKED_STORAGE_KEY);
      if (savedChecked) {
        try {
          setChecked(new Set(JSON.parse(savedChecked) as string[]));
        } catch {
          window.localStorage.removeItem(CHECKED_STORAGE_KEY);
        }
      }
      const savedHideCompleted = window.localStorage.getItem(HIDE_COMPLETED_STORAGE_KEY);
      if (savedHideCompleted === "true") setHideCompleted(true);
      const savedBudget = window.localStorage.getItem(BUDGET_STORAGE_KEY);
      if (savedBudget) setBudget(savedBudget);
      const savedOverrides = window.localStorage.getItem(QUANTITY_OVERRIDES_STORAGE_KEY);
      if (savedOverrides) {
        try {
          setQuantityOverrides(JSON.parse(savedOverrides) as Record<string, number>);
        } catch {
          window.localStorage.removeItem(QUANTITY_OVERRIDES_STORAGE_KEY);
        }
      }
      const savedListsValue = window.localStorage.getItem(SAVED_LISTS_STORAGE_KEY);
      if (savedListsValue) {
        try {
          setSavedLists(JSON.parse(savedListsValue) as SavedShoppingList[]);
        } catch {
          window.localStorage.removeItem(SAVED_LISTS_STORAGE_KEY);
        }
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setItems(getShoppingItems(weeklyPlan, fromDate, toDate).map((item) => ({
        ...item,
        quantity: quantityOverrides[item.product.sku] ?? item.quantity,
      })));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [weeklyPlan, fromDate, toDate, quantityOverrides]);

  useEffect(() => {
    window.localStorage.setItem(MANUAL_STORAGE_KEY, JSON.stringify(manualItems));
  }, [manualItems]);

  useEffect(() => {
    window.localStorage.setItem(CHECKED_STORAGE_KEY, JSON.stringify(Array.from(checked)));
  }, [checked]);

  useEffect(() => {
    window.localStorage.setItem(HIDE_COMPLETED_STORAGE_KEY, String(hideCompleted));
  }, [hideCompleted]);

  useEffect(() => {
    if (budget) window.localStorage.setItem(BUDGET_STORAGE_KEY, budget);
    else window.localStorage.removeItem(BUDGET_STORAGE_KEY);
  }, [budget]);

  useEffect(() => {
    window.localStorage.setItem(SAVED_LISTS_STORAGE_KEY, JSON.stringify(savedLists));
  }, [savedLists]);

  useEffect(() => {
    window.localStorage.setItem(QUANTITY_OVERRIDES_STORAGE_KEY, JSON.stringify(quantityOverrides));
  }, [quantityOverrides]);

  useEffect(() => {
    const saved = window.localStorage.getItem(EXCLUDED_INGREDIENTS_STORAGE_KEY);
    if (!saved || items.length === 0) return;
    let exclusions: string[];
    try {
      exclusions = JSON.parse(saved) as string[];
    } catch {
      return;
    }
    if (exclusions.length === 0) return;
    const controller = new AbortController();
    void fetch("/api/kronan/products/details", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skus: items.map((item) => item.product.sku) }),
      signal: controller.signal,
      cache: "no-store",
    }).then(async (response) => {
      if (!response.ok) return;
      const details = await response.json() as Record<string, { description?: string | null } | null>;
      const warnings: Record<string, string> = {};
      for (const item of items) {
        const match = findExcludedIngredient(details[item.product.sku]?.description, exclusions);
        if (match) warnings[item.product.sku] = match;
      }
      if (!controller.signal.aborted) setIngredientWarnings(warnings);
    }).catch(() => undefined);
    return () => controller.abort();
  }, [items]);

  const total = useMemo(
    () => items.reduce((sum, item) => {
      const price = item.product.onSale
        ? item.product.discountedPrice
        : item.product.price;
      return sum + price * item.quantity;
    }, 0),
    [items]
  );

  const itemGroups = useMemo(() => {
    const normalizedSearch = shoppingSearch.trim().toLocaleLowerCase("is-IS");
    const groups = new Map<string, ShoppingItem[]>();
    for (const item of items) {
      const rawCategory = item.product.categoryPath?.trim();
      const category = rawCategory?.split(/[>/|]/).map((part) => part.trim()).filter(Boolean).pop() ?? "Annað";
      if (normalizedSearch && ![item.product.name, item.product.brand ?? "", category].some((value) => value.toLocaleLowerCase("is-IS").includes(normalizedSearch))) continue;
      groups.set(category, [...(groups.get(category) ?? []), item]);
    }
    return Array.from(groups.entries());
  }, [items, shoppingSearch]);
  const normalizedShoppingSearch = shoppingSearch.trim().toLocaleLowerCase("is-IS");
  const visibleManualItems = manualItems.filter((item) => !normalizedShoppingSearch || [item.name, item.note].some((value) => value.toLocaleLowerCase("is-IS").includes(normalizedShoppingSearch)));
  const totalItemCount = items.length + manualItems.length;
  const completedItemCount = items.filter((item) => checked.has(item.product.sku)).length
    + manualItems.filter((item) => checked.has(`manual:${item.id}`)).length;
  const remainingTotal = items.reduce((sum, item) => {
    if (checked.has(item.product.sku)) return sum;
    const price = item.product.onSale ? item.product.discountedPrice : item.product.price;
    return sum + price * item.quantity;
  }, 0);

  function clearCompleted() {
    if (!window.confirm("Viltu fjarlægja allar vörur sem hafa verið merktar sem keyptar?")) return;
    setItems((current) => current.filter((item) => !checked.has(item.product.sku)));
    setManualItems((current) => current.filter((item) => !checked.has(`manual:${item.id}`)));
    setChecked(new Set());
  }

  function saveList(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = listName.trim();
    if (!name || totalItemCount === 0) return;
    setSavedLists((current) => [
      {
        id: `${Date.now()}-${name}`,
        name,
        createdAt: new Date().toISOString(),
        items,
        manualItems,
        checkedKeys: Array.from(checked),
      },
      ...current,
    ].slice(0, 20));
    setListName("");
  }

  function restoreList(list: SavedShoppingList) {
    setItems(list.items);
    setManualItems(list.manualItems);
    setChecked(new Set(list.checkedKeys ?? []));
  }

  function deleteSavedList(id: string) {
    setSavedLists((current) => current.filter((list) => list.id !== id));
  }

  function toggleChecked(sku: string) {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(sku)) next.delete(sku);
      else next.add(sku);
      return next;
    });
  }

  function addAllToCart() {
    for (const item of items) {
      for (let index = 0; index < item.quantity; index += 1) {
        addProduct(item.product);
      }
    }
  }

  function addManualItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = manualName.trim();
    const quantity = Number(manualQuantity);
    if (!name || !Number.isInteger(quantity) || quantity < 1 || quantity > 999) return;
    setManualItems((current) => [...current, { id: `${Date.now()}-${name}`, name, quantity, note: manualNote.trim() }]);
    setManualName("");
    setManualQuantity("1");
    setManualNote("");
  }

  function removeManualItem(id: string) {
    setManualItems((current) => current.filter((item) => item.id !== id));
    setChecked((current) => {
      const next = new Set(current);
      next.delete(`manual:${id}`);
      return next;
    });
  }

  function changeManualQuantity(id: string, value: string) {
    const quantity = Number(value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) return;
    setManualItems((current) => current.map((item) => item.id === id ? { ...item, quantity } : item));
  }

  function changeManualNote(id: string, note: string) {
    setManualItems((current) => current.map((item) => item.id === id ? { ...item, note } : item));
  }

  function changeProductQuantity(sku: string, value: string) {
    const quantity = Number(value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) return;
    setQuantityOverrides((current) => ({ ...current, [sku]: quantity }));
    setItems((current) => current.map((item) => item.product.sku === sku ? { ...item, quantity } : item));
  }

  function getListText() {
    const productLines = items.map(({ product, quantity }) => `${quantity} stk. - ${product.name}`);
    const manualLines = manualItems.map((item) => `${item.quantity} stk. - ${item.name}`);
    return ["Innkaupalisti", "", ...productLines, ...manualLines].join("\n");
  }

  async function copyList() {
    const text = getListText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function shareList() {
    const text = getListText();
    if (navigator.share) {
      try {
        await navigator.share({ title: "Innkaupalisti", text });
      } catch {
        // The user may cancel the native share dialog.
      }
      return;
    }
    await copyList();
  }

  function exportList() {
    const productLines = items.map(({ product, quantity }) => `${quantity} stk. - ${product.name}`);
    const manualLines = manualItems.map((item) => `${item.quantity} stk. - ${item.name}`);
    const content = ["Innkaupalisti", "", ...productLines, ...manualLines].join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "innkaupalisti.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  function formatProductQuantity(product: ExplorerProduct, quantity: number) {
    if (product.chargedByWeight) return `${quantity} ein. · selt eftir þyngd`;
    return `${quantity} stk.`;
  }

  async function refreshProducts() {
    const skus = Array.from(new Set([
      ...items.map((item) => item.product.sku),
      ...items.flatMap((item) => item.product.sku ? [item.product.sku] : []),
    ]));
    if (skus.length === 0) return;
    setRefreshing(true);
    setRefreshMessage(null);
    try {
      const response = await fetch("/api/kronan/products/details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skus }),
        cache: "no-store",
      });
      if (!response.ok) throw new Error("refresh");
      const details = await response.json() as Record<string, Partial<ExplorerProduct> | null>;
      setItems((current) => current.map((item) => {
        const detail = details[item.product.sku];
        return detail ? { ...item, product: { ...item.product, ...detail, tags: detail.tags ?? item.product.tags } } : item;
      }));
      setRefreshMessage("Verð og framboð hafa verið uppfærð.");
    } catch {
      setRefreshMessage("Ekki tókst að uppfæra verð og framboð.");
    } finally {
      setRefreshing(false);
    }
  }

  async function syncWithKronan() {
    if (!window.confirm("Viltu samstilla innkaupalistann við Krónu-körfuna? Vörur sem eru ekki á listanum verða fjarlægðar úr Krónu-körfunni.")) return;
    setSyncingKronan(true);
    setRefreshMessage(null);
    try {
      const response = await fetch("/api/kronan/cart/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map(({ product, quantity }) => ({ sku: product.sku, quantity })) }),
      });
      if (!response.ok) throw new Error("sync");
      setRefreshMessage("Innkaupalistinn hefur verið samstilltur við Krónu-körfuna.");
    } catch {
      setRefreshMessage("Ekki tókst að samstilla við Krónu-körfuna.");
    } finally {
      setSyncingKronan(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Innkaupalisti</h1>
          <p className="mt-1 text-sm text-secondary">
            Vörur sem þú hefur bætt beint við máltíðir í vikumatseðlinum.
          </p>
        </div>
        {items.length > 0 && (
          <div className="print-hidden flex flex-wrap gap-2">
            <button
              type="button"
              onClick={refreshProducts}
              disabled={refreshing}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-secondary hover:bg-surface-hover hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing ? "Uppfæri…" : "Uppfæra verð"}
            </button>
            <button
              type="button"
              onClick={syncWithKronan}
              disabled={syncingKronan}
              className="rounded-lg border border-accent-border bg-accent-surface px-4 py-2 text-sm font-medium text-accent-foreground hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {syncingKronan ? "Samstilli…" : "Samstilla við Krónu"}
            </button>
            <button
              type="button"
              onClick={copyList}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-secondary hover:bg-surface-hover hover:text-foreground"
            >
              {copied ? "Listi afritaður" : "Afrita lista"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-secondary hover:bg-surface-hover hover:text-foreground"
            >
              Prenta lista
            </button>
            <button
              type="button"
              onClick={exportList}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-secondary hover:bg-surface-hover hover:text-foreground"
            >
              Hlaða niður
            </button>
            <button
              type="button"
              onClick={() => void shareList()}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-secondary hover:bg-surface-hover hover:text-foreground"
            >
              Deila lista
            </button>
            <button
              type="button"
              onClick={addAllToCart}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent-foreground"
            >
              Bæta öllu í körfu
            </button>
            {refreshMessage && <p className="mt-2 w-full text-xs text-secondary" role="status">{refreshMessage}</p>}
          </div>
        )}
      </div>

      <section className="print-hidden rounded-2xl border border-border-subtle bg-surface p-4" aria-labelledby="shopping-period-title">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 id="shopping-period-title" className="text-sm font-semibold">Tímabil innkaupalista</h2>
            <p className="mt-1 text-xs text-secondary">Veldu daga ef þú vilt ekki taka með alla vistaða vikumatseðla.</p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs text-secondary">Frá<input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} className="mt-1 rounded-lg border border-border bg-surface-muted px-2 py-2 text-sm text-foreground" /></label>
            <label className="text-xs text-secondary">Til<input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} className="mt-1 rounded-lg border border-border bg-surface-muted px-2 py-2 text-sm text-foreground" /></label>
            {(fromDate || toDate) && <button type="button" onClick={() => { setFromDate(""); setToDate(""); }} className="rounded-lg border border-border px-3 py-2 text-xs text-secondary hover:bg-surface-hover hover:text-foreground">Allt tímabilið</button>}
          </div>
        </div>
        {invalidDateRange && <p className="mt-3 text-xs font-medium text-danger" role="alert">„Frá“ dagsetning verður að vera á undan eða sama dag og „Til“ dagsetning.</p>}
      </section>

      {totalItemCount === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <h2 className="font-semibold">Innkaupalistinn er tómur</h2>
          <p className="mt-2 text-sm text-secondary">
            Bættu vörum við máltíðir í vikumatseðlinum til að sjá þær hér.
          </p>
          <Link
            href="/meal-plan"
            className="mt-5 inline-block rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background"
          >
            Opna vikumatseðil
          </Link>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-border-subtle bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-secondary">Framvinda innkaupa</span>
                  <span className="font-semibold tabular-nums">{completedItemCount} af {totalItemCount}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted">
                  <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${totalItemCount ? (completedItemCount / totalItemCount) * 100 : 0}%` }} />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setHideCompleted((current) => !current)} className="rounded-lg border border-border px-3 py-2 text-xs text-secondary hover:bg-surface-hover hover:text-foreground">
                  {hideCompleted ? "Sýna keypt" : "Fela keypt"}
                </button>
                {completedItemCount > 0 && <button type="button" onClick={clearCompleted} className="rounded-lg border border-danger-border px-3 py-2 text-xs text-danger hover:bg-danger-surface">Hreinsa keypt</button>}
              </div>
            </div>
            <label className="mt-4 block max-w-xl text-sm text-secondary">
              Leita í innkaupalista
              <input type="search" value={shoppingSearch} onChange={(event) => setShoppingSearch(event.target.value)} placeholder="Til dæmis: mjólk eða grænmeti" className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none placeholder:text-muted focus:border-accent" />
            </label>
          </div>
          <div className="space-y-6">
            {itemGroups.map(([category, categoryItems]) => (
              <section key={category} aria-labelledby={`shopping-category-${category}`}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h2 id={`shopping-category-${category}`} className="text-sm font-semibold uppercase tracking-wide text-secondary">{category}</h2>
                  <p className="text-sm font-semibold tabular-nums text-foreground">
                    {formatPrice(categoryItems.reduce((sum, item) => {
                      const price = item.product.onSale ? item.product.discountedPrice : item.product.price;
                      return sum + price * item.quantity;
                    }, 0))}
                  </p>
                </div>
                <div className="space-y-3">
            {categoryItems.filter(({ product }) => !hideCompleted || !checked.has(product.sku)).map(({ product, quantity }) => {
              const price = product.onSale ? product.discountedPrice : product.price;
              const isChecked = checked.has(product.sku);
              return (
                <article
                  key={product.sku}
                  className={`flex items-center gap-4 rounded-2xl border bg-surface p-4 ${
                    isChecked ? "border-accent-border opacity-60" : "border-border-subtle"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleChecked(product.sku)}
                    className="h-5 w-5 accent-emerald-500"
                    aria-label={`Merkja ${product.name} sem keypt`}
                  />
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                    {product.thumbnail && (
                      <Image
                        src={product.thumbnail}
                        alt={product.name}
                        fill
                        sizes="64px"
                        className="object-contain p-2"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className={`truncate font-semibold ${isChecked ? "line-through" : ""}`}>
                      {product.name}
                    </h2>
                    <label className="mt-1 flex items-center gap-1 text-xs text-secondary">
                      Magn
                      <input type="number" min="1" max="999" value={quantity} onChange={(event) => changeProductQuantity(product.sku, event.target.value)} className="w-16 rounded border border-border bg-surface px-2 py-1 text-sm text-foreground" aria-label={`Magn af ${product.name}`} />
                      <span>· {formatProductQuantity(product, 1)} · {formatPrice(price)} stk.</span>
                    </label>
                    {(product.baseComparisonUnit || product.pricePerKilo !== null) && (
                      <p className="mt-1 text-xs text-muted">
                        {product.baseComparisonUnit && `Samanburðareining: ${product.baseComparisonUnit}`}
                        {product.pricePerKilo !== null && ` · ${formatPrice(product.pricePerKilo)} / kg`}
                      </p>
                    )}
                    {product.temporaryShortage && <p className="mt-1 text-xs font-medium text-warning">Tímabundið uppselt</p>}
                    {product.temporaryShortage && <Link href={`/products?q=${encodeURIComponent(product.name)}`} className="mt-1 inline-block text-xs font-medium text-accent-foreground hover:underline">Leita að staðgengli</Link>}
                    {ingredientWarnings[product.sku] && <p className="mt-1 text-xs font-medium text-danger">Inniheldur útilokað hráefni: {ingredientWarnings[product.sku]}</p>}
                  </div>
                  <p className="font-semibold tabular-nums">{formatPrice(price * quantity)}</p>
                </article>
              );
            })}
                </div>
              </section>
            ))}
          </div>
          <div className="flex justify-end border-t border-border-subtle pt-5">
            <p className="text-lg font-bold">Áætlað samtals: {formatPrice(total)}</p>
          </div>
          <p className="text-xs text-muted">
            Þetta er bráðabirgðalisti fyrir vörur sem eru tengdar beint við máltíðir. Hráefni úr uppskriftum bætist við síðar.
          </p>
        </>
      )}

          <section className="print-hidden rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5" aria-labelledby="manual-shopping-title">
        <h2 id="manual-shopping-title" className="text-lg font-bold">Bæta við handvirku atriði</h2>
        <form onSubmit={addManualItem} className="mt-3 flex flex-col gap-3 sm:flex-row">
          <label className="flex-1 text-sm text-secondary">
            Atriði
            <input
              value={manualName}
              onChange={(event) => setManualName(event.target.value)}
              placeholder="Til dæmis: Kaffisía"
              className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none placeholder:text-muted focus:border-accent"
              required
            />
          </label>
          <label className="sm:w-28 text-sm text-secondary">
            Magn
            <input
              type="number"
              min="1"
              max="999"
              value={manualQuantity}
              onChange={(event) => setManualQuantity(event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none focus:border-accent"
            />
          </label>
          <label className="flex-1 text-sm text-secondary">
            Athugasemd
            <input
              value={manualNote}
              onChange={(event) => setManualNote(event.target.value)}
              placeholder="Til dæmis: ákveðið vörumerki"
              className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none placeholder:text-muted focus:border-accent"
            />
          </label>
          <button type="submit" className="self-end rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent-foreground">Bæta við</button>
        </form>
        {manualItems.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-border-subtle pt-4">
            {visibleManualItems.filter((item) => !hideCompleted || !checked.has(`manual:${item.id}`)).map((item) => {
              const key = `manual:${item.id}`;
              const isChecked = checked.has(key);
              return (
                <div key={item.id} className={`flex items-center gap-3 rounded-xl border border-border-subtle bg-surface-muted p-3 ${isChecked ? "opacity-60" : ""}`}>
                  <input type="checkbox" checked={isChecked} onChange={() => toggleChecked(key)} className="h-5 w-5 accent-emerald-500" aria-label={`Merkja ${item.name} sem keypt`} />
                  <span className={`flex-1 text-sm font-medium ${isChecked ? "line-through" : ""}`}>{item.name}</span>
                  <input
                    value={item.note ?? ""}
                    onChange={(event) => changeManualNote(item.id, event.target.value)}
                    placeholder="Athugasemd"
                    className="w-32 rounded border border-border bg-surface px-2 py-1 text-xs text-foreground placeholder:text-muted"
                    aria-label={`Athugasemd fyrir ${item.name}`}
                  />
                  <label className="flex items-center gap-1 text-xs text-secondary">
                    Magn
                    <input
                      type="number"
                      min="1"
                      max="999"
                      value={item.quantity}
                      onChange={(event) => changeManualQuantity(item.id, event.target.value)}
                      className="w-16 rounded border border-border bg-surface px-2 py-1 text-sm text-foreground"
                      aria-label={`Magn af ${item.name}`}
                    />
                  </label>
                  <button type="button" onClick={() => removeManualItem(item.id)} className="text-xs text-muted hover:text-danger" aria-label={`Fjarlægja ${item.name}`}>Fjarlægja</button>
                </div>
              );
            })}
          </div>
        )}
      </section>

          <section className="print-hidden rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5" aria-labelledby="budget-title">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 id="budget-title" className="text-lg font-bold">Fjárhagsáætlun</h2>
            <p className="mt-1 text-sm text-secondary">Settu hámark fyrir áætluð vöruinnkaup vikunnar.</p>
          </div>
          <label className="text-sm text-secondary sm:w-48">
            Vikulegt hámark í krónum
            <input
              type="number"
              min="0"
              step="100"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              placeholder="Til dæmis: 25000"
              className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-foreground outline-none placeholder:text-muted focus:border-accent"
            />
          </label>
        </div>
        {Number(budget) > 0 && (
          <div className={`mt-4 rounded-xl border p-3 ${total <= Number(budget) ? "border-accent-border bg-accent-surface" : "border-danger-border bg-danger-surface"}`}>
            <p className="font-semibold">{total <= Number(budget) ? "Innan fjárhagsáætlunar" : "Fjárhagsáætlun fer yfir hámark"}</p>
            <p className="mt-1 text-sm text-secondary">
              {total <= Number(budget)
                ? `${formatPrice(Number(budget) - total)} eftir af áætluninni.`
                : `${formatPrice(total - Number(budget))} yfir áætluninni.`}
            </p>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <p className="text-secondary">Eftir að kaupa: <span className="font-semibold tabular-nums text-foreground">{formatPrice(remainingTotal)}</span></p>
          <p className="text-secondary">Keypt: <span className="font-semibold tabular-nums text-foreground">{formatPrice(Math.max(0, total - remainingTotal))}</span></p>
        </div>
      </section>

          <section className="print-hidden rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5" aria-labelledby="saved-lists-title">
        <h2 id="saved-lists-title" className="text-lg font-bold">Vistaðir innkaupalistar</h2>
        <form onSubmit={saveList} className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            value={listName}
            onChange={(event) => setListName(event.target.value)}
            placeholder="Nafn á lista, til dæmis Jólainnkaup"
            className="flex-1 rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent"
            required
          />
          <button type="submit" disabled={totalItemCount === 0} className="rounded-lg border border-accent-border px-4 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent-surface disabled:cursor-not-allowed disabled:opacity-50">Vista lista</button>
        </form>
        {savedLists.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-border-subtle pt-4">
            {savedLists.map((list) => (
              <div key={list.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-muted p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{list.name}</p>
                  <p className="text-xs text-secondary">{new Date(list.createdAt).toLocaleDateString("is-IS")} · {list.items.length + list.manualItems.length} atriði</p>
                </div>
                <button type="button" onClick={() => restoreList(list)} className="text-xs text-accent-foreground hover:underline">Opna</button>
                <button type="button" onClick={() => deleteSavedList(list.id)} className="text-xs text-muted hover:text-danger">Eyða</button>
              </div>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
