
import { describe, expect, it } from "vitest";
import { hasNutritionInformation, normalizeNutrition } from "./nutrition";

describe("normalizeNutrition", () => {
  it("parses the Krónan oats response", () => {
    const result = normalizeNutrition({
      energy: "1551 kJ / 368 kcal",
      fat: "7 g",
      saturatedFat: "1,3 g",
      carbohydrates: "60 g",
      sugars: "1,2 g",
      dietaryFiber: "10 g",
      protein: "12 g",
      salt: "0,0 g",
    });

    expect(result).toEqual({
      energyKcal: 368,
      energyKj: 1551,
      protein: 12,
      carbohydrates: 60,
      sugars: 1.2,
      fat: 7,
      saturatedFat: 1.3,
      dietaryFiber: 10,
      salt: 0,
    });
  });

  it("preserves missing fibre as null", () => {
    const result = normalizeNutrition({
      energy: "389 kJ / 93 kcal",
      protein: "20 g",
    });

    expect(result?.dietaryFiber).toBeNull();
  });

  it("preserves explicitly reported zero", () => {
    const result = normalizeNutrition({
      dietaryFiber: "0 g",
    });

    expect(result?.dietaryFiber).toBe(0);
  });

  it("handles Icelandic decimal commas", () => {
    const result = normalizeNutrition({
      protein: "5,3 g",
      fat: "0,6 g",
    });

    expect(result?.protein).toBe(5.3);
    expect(result?.fat).toBe(0.6);
  });

  it("handles missing nutrition", () => {
    expect(normalizeNutrition(null)).toBeNull();
    expect(normalizeNutrition(undefined)).toBeNull();
    expect(normalizeNutrition({})).toBeNull();
  });

  it("rejects invalid nutritional values", () => {
    const result = normalizeNutrition({
      protein: "Unknown",
      fat: "<0,1 g",
      salt: "-1 g",
    });

    expect(result?.protein).toBeNull();
    expect(result?.fat).toBeNull();
    expect(result?.salt).toBeNull();
  });

  it("parses energy units independently", () => {
    const result = normalizeNutrition({
      energy: "93 kcal",
    });

    expect(result?.energyKcal).toBe(93);
    expect(result?.energyKj).toBeNull();
  });

  it("identifies products with usable nutrition information", () => {
    expect(hasNutritionInformation({ protein: "12 g" })).toBe(true);
    expect(hasNutritionInformation({ protein: "Unknown" })).toBe(false);
    expect(hasNutritionInformation(null)).toBe(false);
  });
});
