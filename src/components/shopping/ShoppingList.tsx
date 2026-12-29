"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useCart } from "@/components/cart/CartProvider";
import type { ExplorerProduct } from "@/lib/kronan/models";
import { formatPrice } from "@/lib/formatters";

interface PlannedMeal {
  product?: ExplorerProduct;
  recipeItems?: Array<{ quantity: number; product: ExplorerProduct }>;
}

interface ShoppingItem {
  product: ExplorerProduct;
  quantity: number;
}

const STORAGE_KEY = "maltidaplan.weekly-meal-plan";

function getShoppingItems(value: unknown): ShoppingItem[] {
  if (!value || typeof value !== "object") return [];

  const grouped = new Map<string, ShoppingItem>();
  for (const day of Object.values(value as Record<string, { meals?: PlannedMeal[] }>)) {
    if (!day || !Array.isArray(day.meals)) continue;
    for (const meal of day.meals) {
      const product = meal?.product;
      if (product?.sku && product.name) {
        const existing = grouped.get(product.sku);
        if (existing) {
          existing.quantity += 1;
        } else {
          grouped.set(product.sku, { product, quantity: 1 });
        }
      }
      for (const recipeItem of meal?.recipeItems ?? []) {
        const recipeProduct = recipeItem.product;
        if (!recipeProduct?.sku || !recipeProduct.name || recipeItem.quantity <= 0) continue;
        const existing = grouped.get(recipeProduct.sku);
        if (existing) {
          existing.quantity += recipeItem.quantity;
        } else {
          grouped.set(recipeProduct.sku, { product: recipeProduct, quantity: recipeItem.quantity });
        }
      }
    }
  }

  return Array.from(grouped.values());
}

export default function ShoppingList() {
  const { addProduct } = useCart();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [checked, setChecked] = useState<Set<string>>(new Set());

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      try {
        setItems(getShoppingItems(JSON.parse(saved)));
      } catch {
        setItems([]);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  const total = useMemo(
    () => items.reduce((sum, item) => {
      const price = item.product.onSale
        ? item.product.discountedPrice
        : item.product.price;
      return sum + price * item.quantity;
    }, 0),
    [items]
  );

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
          <button
            type="button"
            onClick={addAllToCart}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background hover:bg-accent-foreground"
          >
            Bæta öllu í körfu
          </button>
        )}
      </div>

      {items.length === 0 ? (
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
          <div className="space-y-3">
            {items.map(({ product, quantity }) => {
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
                    <p className="mt-1 text-sm text-secondary">
                      {quantity} stk. · {formatPrice(price)} stk.
                    </p>
                  </div>
                  <p className="font-semibold tabular-nums">{formatPrice(price * quantity)}</p>
                </article>
              );
            })}
          </div>
          <div className="flex justify-end border-t border-border-subtle pt-5">
            <p className="text-lg font-bold">Áætlað samtals: {formatPrice(total)}</p>
          </div>
          <p className="text-xs text-muted">
            Þetta er bráðabirgðalisti fyrir vörur sem eru tengdar beint við máltíðir. Hráefni úr uppskriftum bætist við síðar.
          </p>
        </>
      )}
    </section>
  );
}
