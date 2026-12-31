import { describe, expect, it } from "vitest";

import {
  isMeaningfulSearchQuery,
  normalizeSearchText,
} from "./search";

describe("search normalization", () => {
  it("treats punctuation-only input as empty", () => {
    expect(normalizeSearchText("!?--...")).toBe("");
    expect(isMeaningfulSearchQuery("!?--...")).toBe(false);
  });

  it("keeps Icelandic letters and requires two meaningful characters", () => {
    expect(normalizeSearchText("Kjúklingur!")).toBe("kjuklingur");
    expect(isMeaningfulSearchQuery("a!")).toBe(false);
    expect(isMeaningfulSearchQuery("ós")).toBe(true);
  });
});
