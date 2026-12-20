export function hasUsableSellingPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) && price > 0;
}
