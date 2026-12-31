
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import ProductNutrition from "./ProductNutrition";

import { formatPrice } from "@/lib/formatters";
import { PRODUCT_TAGS } from "@/lib/kronan/tags";
import { useCart } from "@/components/cart/CartProvider";

import type {
  ExplorerProduct,
  ProductNutrition as Nutrition,
} from "@/lib/kronan/models";

const FAVORITE_PRODUCTS_KEY = "maltidaplan.favorite-products";

interface ProductCardProps {
  product: ExplorerProduct;
  nutrition?: Nutrition | null;
  nutritionLoading?: boolean;
  nutritionError?: boolean;
  onOpenDetails?: () => void;
  isCompared?: boolean;
  onToggleCompare?: () => void;
  ingredientWarning?: string;
}

export default function ProductCard({
  product,
  nutrition,
  nutritionLoading = false,
  nutritionError = false,
  onOpenDetails,
  isCompared = false,
  onToggleCompare,
  ingredientWarning,
}: ProductCardProps) {
  const { addProduct } = useCart();
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    function refreshFavorite() {
      const saved = window.localStorage.getItem(FAVORITE_PRODUCTS_KEY);
      if (!saved) {
        setIsFavorite(false);
        return;
      }
      try {
        const products = JSON.parse(saved) as ExplorerProduct[];
        setIsFavorite(products.some((item) => item.sku === product.sku));
      } catch {
        setIsFavorite(false);
      }
    }

    refreshFavorite();
    window.addEventListener("maltidaplan:favorite-products-changed", refreshFavorite);
    return () => window.removeEventListener("maltidaplan:favorite-products-changed", refreshFavorite);
  }, [product.sku]);

  function toggleFavorite() {
    const saved = window.localStorage.getItem(FAVORITE_PRODUCTS_KEY);
    let products: ExplorerProduct[] = [];
    try {
      products = saved ? JSON.parse(saved) as ExplorerProduct[] : [];
    } catch {
      products = [];
    }
    const next = products.some((item) => item.sku === product.sku)
      ? products.filter((item) => item.sku !== product.sku)
      : [...products, product];
    window.localStorage.setItem(FAVORITE_PRODUCTS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("maltidaplan:favorite-products-changed"));
  }
  const isKeyhole = product.tags.some(
    (tag) => tag.slug === PRODUCT_TAGS.KEYHOLE
  );

  const otherTags = product.tags.filter(
    (tag) => tag.slug !== PRODUCT_TAGS.KEYHOLE
  );

  const displayPrice = product.onSale
    ? product.discountedPrice
    : product.price;

  return (
    <article
      className="relative flex h-full cursor-pointer flex-col rounded-2xl border border-border-subtle bg-surface p-4 transition-colors hover:border-border"
      role="group"
      onClick={onOpenDetails}
    >
      {product.onSale &&
        product.discountPercent > 0 && (
          <div className="absolute left-3 top-3 z-10 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">
            -{product.discountPercent}%
          </div>
        )}

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          toggleFavorite();
        }}
        className="absolute right-3 top-3 z-10 rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-secondary hover:text-warning"
        aria-label={isFavorite ? `Fjarlægja ${product.name} úr uppáhaldi` : `Bæta ${product.name} í uppáhald`}
        aria-pressed={isFavorite}
      >
        {isFavorite ? "★" : "☆"}
      </button>

      <div className="relative aspect-square overflow-hidden rounded-xl bg-stone-100">
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-contain p-3"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-stone-500">
            <span
              aria-hidden="true"
              className="text-3xl"
            >
              🛒
            </span>

            <span className="text-xs">
              Engin mynd
            </span>
          </div>
        )}
      </div>

      <div className="mt-4">
        {product.brand && (
          <p className="mb-1 text-xs text-muted">
            {product.brand}
          </p>
        )}

        <h3 className="text-sm font-semibold leading-snug text-foreground">
          {product.name}
        </h3>

        {product.priceInfo && (
          <p className="mt-1 text-xs leading-relaxed text-secondary">
            {product.priceInfo}
          </p>
        )}
      </div>

      {(isKeyhole || otherTags.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {isKeyhole && (
            <span className="rounded-full border border-accent-border bg-accent-surface px-2 py-1 text-[10px] font-medium text-accent-foreground">
              ✓ Skráargatið
            </span>
          )}

          {otherTags.map((tag) => (
            <span
              key={tag.slug}
              className="rounded-full bg-surface-muted px-2 py-1 text-[10px] font-medium text-secondary"
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      <div onClick={(event) => event.stopPropagation()}>
        <ProductNutrition
          nutrition={nutrition}
          loading={nutritionLoading}
          error={nutritionError}
        />
      </div>

      {ingredientWarning && (
        <p className="mt-3 rounded-lg border border-danger-border bg-danger-surface px-2 py-2 text-xs font-medium text-danger">
          Inniheldur útilokað hráefni: {ingredientWarning}
        </p>
      )}

      <div className="mt-auto pt-4">
        <div className="border-t border-border-subtle pt-3">
          {product.onSale &&
            product.price > displayPrice && (
              <p className="text-xs text-muted line-through">
                {formatPrice(product.price)}
              </p>
            )}

          {displayPrice > 0 ? (
            <p
              className={`text-lg font-bold ${
                product.onSale
                  ? "text-danger"
                  : "text-foreground"
              }`}
            >
              {product.chargedByWeight && (
                <span className="mr-1 text-xs font-normal text-secondary">
                  u.þ.b.
                </span>
              )}

              {formatPrice(displayPrice)}
            </p>
          ) : (
            <p className="text-sm font-medium text-muted">
              Verð ekki tiltækt
            </p>
          )}

          {product.pricePerKilo !== null && product.pricePerKilo > 0 && (
            <p className="mt-1 text-xs text-secondary">
              Samanburðarverð: {formatPrice(product.pricePerKilo)} / kg
            </p>
          )}
          {product.baseComparisonUnit && (
            <p className="mt-1 text-xs text-muted">
              Miðað við {product.baseComparisonUnit}
            </p>
          )}

          {product.temporaryShortage && (
            <p className="mt-2 text-xs font-medium text-warning">
              Tímabundið uppselt
            </p>
          )}

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              addProduct(product);
            }}
            className="mt-3 w-full rounded-lg border border-accent-border bg-accent-surface px-3 py-2 text-sm font-medium text-accent-foreground hover:bg-surface-hover"
          >
            Bæta í körfu
          </button>
          {onToggleCompare && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onToggleCompare();
              }}
              className={`mt-2 w-full rounded-lg border px-3 py-2 text-sm font-medium ${isCompared ? "border-accent-border bg-accent-surface text-accent-foreground" : "border-border text-secondary hover:bg-surface-hover hover:text-foreground"}`}
              aria-pressed={isCompared}
            >
              {isCompared ? "Hætta samanburði" : "Bera saman"}
            </button>
          )}
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              window.localStorage.setItem(
                "maltidaplan.pending-meal-product",
                JSON.stringify(product)
              );
              router.push("/meal-plan");
            }}
            className="mt-2 w-full rounded-lg border border-border px-3 py-2 text-sm font-medium text-secondary hover:bg-surface-hover hover:text-foreground"
          >
            Bæta í vikumatseðil
          </button>
        </div>
      </div>

      {onOpenDetails && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpenDetails();
          }}
          className="mt-3 rounded-lg py-1 text-center text-xs font-medium text-accent-foreground hover:bg-accent-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Smelltu til að sjá nánar
        </button>
      )}
    </article>
  );
}
