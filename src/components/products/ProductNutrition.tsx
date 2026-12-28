
import type {
  ProductNutrition as Nutrition,
} from "@/lib/kronan/models";

import {
  normalizeNutrition,
} from "@/lib/kronan/nutrition";

import {
  formatNutrient,
} from "@/lib/formatters";

interface ProductNutritionProps {
  nutrition?: Nutrition | null;
  loading?: boolean;
  error?: boolean;
}

interface NutrientProps {
  label: string;
  value: number | null;
}

function Nutrient({
  label,
  value,
}: NutrientProps) {
  return (
    <div className="rounded-lg bg-surface-muted p-2">
      <p className="text-[10px] text-secondary">
        {label}
      </p>

      <p className="text-sm font-semibold tabular-nums text-foreground">
        {formatNutrient(value)}
      </p>
    </div>
  );
}

const nutrientLabels: Record<string, string> = {
  energy: "Orka",
  fat: "Fita",
  saturatedFat: "Mettuð fita",
  carbohydrates: "Kolvetni",
  sugars: "Sykurtegundir",
  dietaryFiber: "Trefjar",
  protein: "Prótein",
  salt: "Salt",
};

export default function ProductNutrition({
  nutrition,
  loading = false,
  error = false,
}: ProductNutritionProps) {
  if (loading) {
    return (
      <div
        role="status"
        className="mt-4 animate-pulse space-y-2 border-t border-border-subtle pt-3"
      >
        <span className="sr-only">
          Sæki næringargildi...
        </span>

        <div className="h-6 w-24 rounded bg-surface-muted" />

        <div className="grid grid-cols-2 gap-2">
          {Array.from(
            { length: 4 },
            (_, index) => (
              <div
                key={index}
                className="h-12 rounded-lg bg-surface-muted"
              />
            )
          )}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <p className="mt-3 text-xs text-muted">
        Ekki tókst að sækja næringargildi.
      </p>
    );
  }

  const normalized = normalizeNutrition(nutrition);

  if (!nutrition || !normalized) {
    return (
      <p className="mt-3 text-xs text-muted">
        Næringargildi ekki tiltæk.
      </p>
    );
  }

  return (
    <section
      aria-label="Næringarupplýsingar"
      className="mt-4 border-t border-border-subtle pt-3"
    >
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted">
        Næringargildi
      </p>

      <div className="mb-3 mt-1">
        <span className="text-2xl font-bold tabular-nums text-foreground">
          {formatNutrient(
            normalized.energyKcal,
            ""
          )}
        </span>

        {normalized.energyKcal !== null && (
          <span className="ml-1 text-xs text-secondary">
            kcal
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Nutrient
          label="Prótein"
          value={normalized.protein}
        />

        <Nutrient
          label="Kolvetni"
          value={normalized.carbohydrates}
        />

        <Nutrient
          label="Fita"
          value={normalized.fat}
        />

        <Nutrient
          label="Trefjar"
          value={normalized.dietaryFiber}
        />
      </div>

      <details className="mt-3">
        <summary className="text-xs font-medium text-secondary transition hover:text-foreground">
          Öll næringargildi
        </summary>

        <dl className="mt-2 divide-y divide-border-subtle">
          {Object.entries(nutrition).map(
            ([key, value]) => (
              <div
                key={key}
                className="flex items-start justify-between gap-2 py-2 text-xs"
              >
                <dt className="text-secondary">
                  {nutrientLabels[key] ?? key}
                </dt>

                <dd className="text-right font-medium tabular-nums text-foreground">
                  {value}
                </dd>
              </div>
            )
          )}
        </dl>

        <p className="mt-2 text-[10px] text-muted">
          Næringarupplýsingar frá Krónunni.
        </p>
      </details>
    </section>
  );
}
