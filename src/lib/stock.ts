import type { Product } from "./types";

/**
 * El stock sigue esta convención:
 *  - null  => no se controla stock (sin límite)
 *  - 0     => agotado
 *  - >= 1  => unidades disponibles
 */

export function hasStockLimit(product: Pick<Product, "stock">): boolean {
  return typeof product.stock === "number" && product.stock >= 0;
}

export function isOutOfStock(product: Pick<Product, "stock">): boolean {
  return hasStockLimit(product) && product.stock === 0;
}

export function isLowStock(product: Pick<Product, "stock">, threshold = 5): boolean {
  return hasStockLimit(product) && product.stock! <= threshold;
}

export function maxPurchaseQuantity(
  product: Pick<Product, "stock">,
  fallback: number
): number {
  if (!hasStockLimit(product)) return fallback;
  return Math.max(0, product.stock!);
}