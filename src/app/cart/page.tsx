"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import AppFooter from "@/components/layout/AppFooter";
import AppHeader from "@/components/layout/AppHeader";
import { useCart } from "@/components/cart/CartProvider";
import { formatPrice } from "@/lib/formatters";

export default function CartPage() {
  const { items, total, changeQuantity, removeProduct, clearCart } = useCart();
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  async function syncWithKronan() {
    if (!window.confirm("Viltu uppfæra Krónu-körfuna þannig að hún samsvari körfunni hér? Vörur sem eru þar fyrir en ekki hér verða fjarlægðar.")) {
      return;
    }

    setSyncing(true);
    setSyncMessage(null);
    setSyncError(null);

    try {
      const response = await fetch("/api/kronan/cart/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ product, quantity }) => ({ sku: product.sku, quantity })),
        }),
      });
      const result = (await response.json()) as { message?: string; lineCount?: number };

      if (!response.ok) {
        throw new Error("Ekki tókst að uppfæra Krónu-körfuna.");
      }

      setSyncMessage(`Krónu-karfan hefur verið uppfærð með ${result.lineCount ?? items.length} vörulínum.`);
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : "Ekki tókst að uppfæra Krónu-körfuna.");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Karfa</h1>
            <p className="mt-1 text-sm text-secondary">Vörur sem þú hefur valið í Máltíðaplani.</p>
          </div>
          {items.length > 0 && <button type="button" onClick={clearCart} className="text-sm text-danger hover:underline">Hreinsa körfu</button>}
        </div>

        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
            <h2 className="font-semibold">Karfan er tóm</h2>
            <p className="mt-2 text-sm text-secondary">Bættu vörum við úr vöruleitinni.</p>
            <Link href="/products" className="mt-5 inline-block rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background">Skoða vörur</Link>
            <button type="button" onClick={syncWithKronan} disabled={syncing} className="mt-3 block w-full text-sm text-accent-foreground hover:underline disabled:opacity-60">
              {syncing ? "Uppfæri körfu…" : "Hreinsa Krónu-körfu"}
            </button>
            {syncMessage && <p className="mt-3 text-sm text-accent-foreground" role="status">{syncMessage}</p>}
            {syncError && <p className="mt-3 text-sm text-danger" role="alert">{syncError}</p>}
          </div>
        ) : (
          <>
            <div className="mt-8 space-y-3">
              {items.map(({ product, quantity }) => {
                const price = product.onSale ? product.discountedPrice : product.price;
                return <article key={product.sku} className="flex items-center gap-4 rounded-2xl border border-border-subtle bg-surface p-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                    {product.thumbnail && <Image src={product.thumbnail} alt={product.name} fill sizes="80px" className="object-contain p-2" />}
                  </div>
                  <div className="min-w-0 flex-1"><h2 className="truncate font-semibold">{product.name}</h2><p className="mt-1 text-sm text-secondary">{formatPrice(price)} stk.</p></div>
                  <div className="flex items-center gap-2"><button type="button" onClick={() => changeQuantity(product.sku, quantity - 1)} className="h-8 w-8 rounded-lg border border-border text-lg hover:bg-surface-hover" aria-label={`Fækka magni af ${product.name}`}>−</button><span className="w-6 text-center text-sm tabular-nums">{quantity}</span><button type="button" onClick={() => changeQuantity(product.sku, quantity + 1)} className="h-8 w-8 rounded-lg border border-border text-lg hover:bg-surface-hover" aria-label={`Auka magn af ${product.name}`}>+</button></div>
                  <p className="w-24 text-right font-semibold tabular-nums">{formatPrice(price * quantity)}</p>
                  <button type="button" onClick={() => removeProduct(product.sku)} className="text-xs text-muted hover:text-danger" aria-label={`Fjarlægja ${product.name}`}>Fjarlægja</button>
                </article>;
              })}
            </div>
            <div className="mt-6 flex justify-end border-t border-border-subtle pt-5"><p className="text-lg font-bold">Samtals: {formatPrice(total)}</p></div>
            <div className="mt-6 rounded-2xl border border-accent-border bg-accent-surface p-4">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold">Krónu-karfa</h2>
                  <p className="mt-1 text-sm text-secondary">Uppfærðu virku körfuna þína hjá Krónu með vörunum hér.</p>
                </div>
                <button type="button" onClick={syncWithKronan} disabled={syncing} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-60">
                  {syncing ? "Uppfæri körfu…" : "Uppfæra Krónu-körfu"}
                </button>
              </div>
              {syncMessage && <p className="mt-3 text-sm text-accent-foreground" role="status">{syncMessage}</p>}
              {syncError && <p className="mt-3 text-sm text-danger" role="alert">{syncError}</p>}
            </div>
          </>
        )}
      </main>
      <AppFooter />
    </div>
  );
}
