
import { describe, expect, it } from "vitest";

import { isProductAvailable } from "./availability";

describe("isProductAvailable", () => {
  it("includes available products with a valid price", () => {
    expect(
      isProductAvailable({
        temporaryShortage: false,
        price: 540,
      })
    ).toBe(true);
  });

  it("excludes temporarily unavailable products", () => {
    expect(
      isProductAvailable({
        temporaryShortage: true,
        price: 540,
      })
    ).toBe(false);
  });

  it("excludes products with a zero price", () => {
    expect(
      isProductAvailable({
        temporaryShortage: false,
        price: 0,
      })
    ).toBe(false);
  });

  it("excludes unavailable products with a zero price", () => {
    expect(
      isProductAvailable({
        temporaryShortage: true,
        price: 0,
      })
    ).toBe(false);
  });

  it("excludes products with a negative price", () => {
    expect(
      isProductAvailable({
        temporaryShortage: false,
        price: -100,
      })
    ).toBe(false);
  });
});
