
interface ProductAvailability {
  temporaryShortage: boolean;
  price: number;
}

export function isProductAvailable(
  product: ProductAvailability
): boolean {
  return (
    !product.temporaryShortage &&
    product.price > 0
  );
}
