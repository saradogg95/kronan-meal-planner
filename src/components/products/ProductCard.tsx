
import Image from "next/image";
import { useRouter } from "next/navigation";

import ProductNutrition from "./ProductNutrition";

import { formatPrice } from "@/lib/formatters";
import { PRODUCT_TAGS } from "@/lib/kronan/tags";
import { useCart } from "@/components/cart/CartProvider";

import type {
  ExplorerProduct,
  ProductNutrition as Nutrition,
} from "@/lib/kronan/models";

interface ProductCardProps {
  product: ExplorerProduct;
  nutrition?: Nutrition | null;
  nutritionLoading?: boolean;
  nutritionError?: boolean;
  onOpenDetails?: () => void;
}

export default function ProductCard({
  product,
  nutrition,
  nutritionLoading = false,
  nutritionError = false,
  onOpenDetails,
}: ProductCardProps) {
  const { addProduct } = useCart();
  const router = useRouter();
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
      role={onOpenDetails ? "button" : undefined}
      tabIndex={onOpenDetails ? 0 : undefined}
      onClick={onOpenDetails}
      onKeyDown={(event) => {
        if (
          onOpenDetails &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          onOpenDetails();
        }
      }}
    >
      {product.onSale &&
        product.discountPercent > 0 && (
          <div className="absolute left-3 top-3 z-10 rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white">
            -{product.discountPercent}%
          </div>
        )}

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
        <p className="mt-3 text-center text-xs font-medium text-accent-foreground">
          Smelltu til að sjá nánar
        </p>
      )}
    </article>
  );
}
