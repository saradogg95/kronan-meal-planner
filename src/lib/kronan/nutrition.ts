
import type {
  ProductNutrition,
  NormalizedNutrition,
} from "./models";

function parseNumber(
  value: string | undefined
): number | null {
  if (!value) {
    return null;
  }

  const parsed = Number(
    value.replace(",", ".").trim()
  );

  return Number.isFinite(parsed) && parsed >= 0
    ? parsed
    : null;
}

function parseGrams(
  value: string | undefined
): number | null {
  if (!value) {
    return null;
  }

  const match = value
    .trim()
    .match(/^(\d+(?:[.,]\d+)?)\s*g$/i);

  return match
    ? parseNumber(match[1])
    : null;
}

function parseEnergy(
  value: string | undefined,
  unit: "kcal" | "kJ"
): number | null {
  if (!value) {
    return null;
  }

  const pattern = new RegExp(
    `(\\d+(?:[.,]\\d+)?)\\s*${unit}\\b`,
    "i"
  );

  const match = value.match(pattern);

  return match
    ? parseNumber(match[1])
    : null;
}

export function normalizeNutrition(
  nutrition: ProductNutrition | null | undefined
): NormalizedNutrition | null {
  if (
    !nutrition ||
    Object.keys(nutrition).length === 0
  ) {
    return null;
  }

  return {
    energyKcal: parseEnergy(
      nutrition.energy,
      "kcal"
    ),

    energyKj: parseEnergy(
      nutrition.energy,
      "kJ"
    ),

    protein: parseGrams(nutrition.protein),

    carbohydrates: parseGrams(
      nutrition.carbohydrates
    ),

    sugars: parseGrams(nutrition.sugars),

    fat: parseGrams(nutrition.fat),

    saturatedFat: parseGrams(
      nutrition.saturatedFat
    ),

    dietaryFiber: parseGrams(
      nutrition.dietaryFiber
    ),

    salt: parseGrams(nutrition.salt),
  };
}

export function hasNutritionInformation(
  nutrition: ProductNutrition | null | undefined
): boolean {
  const normalized = normalizeNutrition(nutrition);
  return normalized !== null && Object.values(normalized).some((value) => value !== null);
}
