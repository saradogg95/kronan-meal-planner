
import type { components } from "@/types/kronan";

export type ProductSearchInput =
  components["schemas"]["PublicSearchInput"];

export type ProductSearchResult =
  components["schemas"]["PublicPaginatedSearchResult"];

export type ProductSearchHit =
  components["schemas"]["PublicSearchHit"];

export type ProductDetail =
  components["schemas"]["PublicProductDetail"];

export type ProductTag =
  components["schemas"]["PublicProductTag"];

export type ProductCategory =
  components["schemas"]["PublicCategory"];
  
export type Product =
  components["schemas"]["PublicProduct"];

export type ProductTagResult =
  components["schemas"]["PublicTagProductListResponse"];

export type ProductCategoryResult =
  components["schemas"]["PublicCategoryProductList"];
