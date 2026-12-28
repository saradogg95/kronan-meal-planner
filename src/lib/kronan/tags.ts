
export const PRODUCT_TAGS = {
  KEYHOLE: "keyhole",
  HEALTH_CART: "has_health_cart_points",
  LOW_PRICE: "low_price",
  ORGANIC: "bio",
  ICELANDIC: "icelandic",
  VEGAN: "vegan",
  GLUTEN_FREE: "glutenfree",
  LACTOSE_FREE: "lactosefree",
  FROZEN: "frozen_goods",
  FAIRTRADE: "fairtrade",
  NEW: "new_product",
  SEASONAL: "season_best",
} as const;

export type ProductTagSlug =
  (typeof PRODUCT_TAGS)[keyof typeof PRODUCT_TAGS];
