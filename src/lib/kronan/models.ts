
import type { ProductTag } from "./types";

export interface ExplorerProduct {
  sku: string;
  name: string;
  thumbnail: string | null;

  price: number;
  discountedPrice: number;
  discountPercent: number;
  onSale: boolean;

  priceInfo: string | null;
  chargedByWeight: boolean;
  pricePerKilo: number | null;
  baseComparisonUnit: string | null;

  temporaryShortage: boolean;

  categoryPath: string | null;
  brand: string | null;

  tags: ProductTag[];
}

export interface ExplorerProductPage {
  count: number;
  page: number;
  pageCount: number;
  hasNextPage: boolean;
  products: ExplorerProduct[];
}


export type ProductNutrition =
  Record<string, string>;

export type NutritionBySku = Record<
  string,
  ProductNutrition | null
>;


export interface NormalizedNutrition {
  energyKcal: number | null;
  energyKj: number | null;

  protein: number | null;
  carbohydrates: number | null;
  sugars: number | null;

  fat: number | null;
  saturatedFat: number | null;

  dietaryFiber: number | null;
  salt: number | null;
}
