
export function formatPrice(price: number): string {
  const formatted = Math.round(price)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `${formatted} kr.`;
}

export function formatNutrient(
  value: number | null,
  unit = "g"
): string {
  if (
    value === null ||
    !Number.isFinite(value)
  ) {
    return "—";
  }

  const formatted = Number(
    value.toFixed(2)
  )
    .toString()
    .replace(".", ",");

  return unit
    ? `${formatted} ${unit}`
    : formatted;
}
