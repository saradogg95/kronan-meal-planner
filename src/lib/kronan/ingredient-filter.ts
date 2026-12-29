const ingredientAliases: Record<string, string[]> = {
  aspartam: [
    "aspartam",
    "aspartame",
    "e951",
    "e-951",
    "e 951",
    "e962",
    "e-962",
    "e 962",
  ],
  "asesulfam-k": [
    "asesúlfam-k",
    "asesúlfam k",
    "acesulfam k",
    "acesulfam-k",
    "acesulfame k",
    "acesulfame-k",
    "e950",
    "e-950",
    "e 950",
  ],
  maltitol: [
    "maltitol",
    "malitol",
    "e965",
    "e-965",
    "e 965",
  ],
};

export const COMMON_INGREDIENT_EXCLUSIONS = [
  {
    label: "Aspartam",
  },
  {
    label: "Asesúlfam-K",
  },
  {
    label: "Maltitol",
  },
];

function normalizeIngredientText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("is-IS")
    .replace(/[‐‑‒–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function hasIngredientAlias(
  text: string,
  alias: string
) {
  const normalizedAlias = normalizeIngredientText(alias);
  const escaped = normalizedAlias.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  return new RegExp(
    `(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`,
    "i"
  ).test(text);
}

export function findExcludedIngredient(
  description: string | null | undefined,
  exclusions: string[]
) {
  if (!description || exclusions.length === 0) {
    return null;
  }

  const text = normalizeIngredientText(description);

  for (const exclusion of exclusions) {
    const normalizedExclusion = normalizeIngredientText(exclusion);
    const aliases = ingredientAliases[normalizedExclusion] ?? [exclusion];

    if (aliases.some((alias) => hasIngredientAlias(text, alias))) {
      return exclusion;
    }
  }

  return null;
}

export function filterProductsByIngredients<T extends { sku: string }>(
  products: T[],
  descriptions: Record<string, string | null>,
  exclusions: string[]
) {
  return products.filter(
    (product) =>
      !findExcludedIngredient(
        descriptions[product.sku],
        exclusions
      )
  );
}
