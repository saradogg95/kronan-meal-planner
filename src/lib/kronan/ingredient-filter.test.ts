import { describe, expect, it } from "vitest";

import {
  findExcludedIngredient,
  filterProductsByIngredients,
} from "./ingredient-filter";

describe("ingredient filtering", () => {
  it("matches Icelandic, English and E-number aspartame aliases", () => {
    expect(findExcludedIngredient("Aspartam, sykur og kakó", ["Aspartam"]))
      .toBe("Aspartam");
    expect(findExcludedIngredient("aspartame flavour", ["Aspartam"]))
      .toBe("Aspartam");
    expect(findExcludedIngredient("Sætuefni E-951", ["Aspartam"]))
      .toBe("Aspartam");
  });

  it("matches acesulfame K and maltitol aliases", () => {
    expect(findExcludedIngredient("Acesulfame-K (E950)", ["Asesúlfam-K"]))
      .toBe("Asesúlfam-K");
    expect(findExcludedIngredient("Acesulfam-K", ["Asesúlfam-K"]))
      .toBe("Asesúlfam-K");
    expect(findExcludedIngredient("Maltitol E-965", ["Maltitol"]))
      .toBe("Maltitol");
    expect(findExcludedIngredient("Malitol", ["Maltitol"]))
      .toBe("Maltitol");
  });

  it("does not match a partial unrelated word", () => {
    expect(findExcludedIngredient("asp artam", ["Aspartam"]))
      .toBeNull();
  });

  it("filters products using detail descriptions", () => {
    const result = filterProductsByIngredients(
      [{ sku: "1" }, { sku: "2" }],
      { "1": "Aspartam", "2": "Sykur" },
      ["Aspartam"]
    );
    expect(result.map((product) => product.sku)).toEqual(["2"]);
  });
});
