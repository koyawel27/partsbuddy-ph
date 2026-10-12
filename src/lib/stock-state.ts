import type { Part } from "@/hooks/useParts";

export type StockState = "in" | "low" | "out";

/**
 * The one definition of stock state for the Owner screens, shared by Today and Stock:
 * out is zero, low is at or below the part's own threshold (but not zero), in is above it.
 */
export function stockState(part: Pick<Part, "quantity" | "low_stock_threshold">): StockState {
  if (part.quantity <= 0) return "out";
  if (part.quantity <= part.low_stock_threshold) return "low";
  return "in";
}
