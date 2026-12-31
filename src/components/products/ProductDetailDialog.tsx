"use client";

import Image from "next/image";
import { useEffect } from "react";

import { useProductDetails } from "@/hooks/useProductDetails";
import type { ExplorerProduct } from "@/lib/kronan/models";

interface ProductDetailDialogProps {
  product: ExplorerProduct | null;
  onClose: () => void;
}

const nutritionLabels: Record<string, string> = {
  energy: "Orka",
  fat: "Fita",
  saturatedFat: "Mettuð fita",
  carbohydrates: "Kolvetni",
  sugars: "Sykurtegundir",
  dietaryFiber: "Trefjar",
  protein: "Prótein",
  salt: "Salt",
};

function getNutritionLabel(key: string) {
  return nutritionLabels[key] ?? key;
}

export default function ProductDetailDialog({
  product,
  onClose,
}: ProductDetailDialogProps) {
  const { details, loading, error } = useProductDetails(
    product ? [product.sku] : []
  );
  const detail = product ? details[product.sku] : null;

  useEffect(() => {
    if (!product) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, product]);

  if (!product) return null;

  const image = detail?.image ?? product.thumbnail;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-detail-title"
        className="max-h-[95vh] w-full max-w-4xl overflow-y-auto rounded-t-2xl border border-border bg-surface p-5 shadow-2xl sm:rounded-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Vöruupplýsingar
            </p>
            <h2
              id="product-detail-title"
              className="mt-1 text-xl font-bold text-foreground"
            >
              {product.name}
            </h2>
            {product.brand && (
              <p className="mt-1 text-sm text-secondary">{product.brand}</p>
            )}
          </div>

          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Loka vörupplýsingum"
            className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-lg leading-none text-secondary hover:bg-surface-hover hover:text-foreground"
          >
            ×
          </button>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.2fr)]">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-stone-100">
            {image ? (
              <Image
                src={image}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 90vw, 35vw"
                className="object-contain p-5"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-stone-500">
                Engin mynd tiltæk
              </div>
            )}
          </div>

          <div className="space-y-6">
            {loading && (
              <p className="text-sm text-secondary">
                Sæki nánari vöruupplýsingar...
              </p>
            )}

            {error && (
              <p className="rounded-lg border border-danger-border bg-danger-surface p-3 text-sm text-danger">
                Ekki tókst að sækja nánari vöruupplýsingar.
              </p>
            )}

            {detail && (
              <>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Innihald og lýsing
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-secondary">
                    {detail.description || "Engar innihaldsupplýsingar tiltækar."}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-foreground">Vöruflokkur</h3>
                  {product.categoryPath ? (
                    <p className="mt-2 text-sm text-secondary">{product.categoryPath}</p>
                  ) : (
                    <p className="mt-2 text-sm text-warning">Vöruflokkur er ekki tiltækur.</p>
                  )}
                </div>

                {(detail.qtyInSalesUnit !== null && detail.qtyInSalesUnit !== undefined
                  || detail.qtyPerBaseCompUnit !== null && detail.qtyPerBaseCompUnit !== undefined
                  || detail.countryOfOrigin) && (
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Magn og uppruni
                    </h3>
                    <dl className="mt-2 space-y-1 text-sm">
                      {detail.qtyInSalesUnit !== null && detail.qtyInSalesUnit !== undefined && detail.qtyInSalesUnit > 0 && (
                        <div className="flex justify-between gap-4">
                          <dt className="text-secondary">Magn í sölueiningu</dt>
                          <dd className="text-right text-foreground">{detail.qtyInSalesUnit}</dd>
                        </div>
                      )}
                      {detail.qtyPerBaseCompUnit !== null && detail.qtyPerBaseCompUnit !== undefined && detail.qtyPerBaseCompUnit > 0 && (
                        <div className="flex justify-between gap-4">
                          <dt className="text-secondary">Magn á samanburðareiningu</dt>
                          <dd className="text-right text-foreground">{detail.qtyPerBaseCompUnit}</dd>
                        </div>
                      )}
                      {detail.countryOfOrigin && (
                        <div className="flex justify-between gap-4">
                          <dt className="text-secondary">Upprunaland</dt>
                          <dd className="text-right text-foreground">{detail.countryOfOrigin}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Næringargildi
                  </h3>
                  {detail.nutrition && Object.keys(detail.nutrition).length > 0 ? (
                    <dl className="mt-2 divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface-muted px-3">
                      {Object.entries(detail.nutrition).map(([key, value]) => (
                        <div key={key} className="flex justify-between gap-4 py-2 text-sm">
                          <dt className="text-secondary">
                            {getNutritionLabel(key)}
                          </dt>
                          <dd className="text-right text-foreground">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="mt-2 text-sm text-muted">
                      Næringargildi ekki tiltæk.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
