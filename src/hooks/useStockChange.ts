import { toast } from "sonner";

import { useUpdateQuantity, type Part } from "@/hooks/useParts";

/**
 * Stock −/+ for the Owner screens (Today and Stock), so both behave the same way.
 *
 * It wraps `useUpdateQuantity`, whose optimistic update and rollback are unchanged, and adds the
 * two things the screens used to do themselves: the warning when the last available part goes to
 * zero (the shop then leaves Rider discovery) and a visible message when an update fails.
 */
export function useStockChange(shopId: string | undefined, parts: Part[]) {
  const update = useUpdateQuantity(shopId);

  function warnIfLastAvailable(partId: string) {
    const remaining = parts.filter(
      (part) => part.id !== partId && part.is_available && part.quantity > 0,
    ).length;

    if (remaining === 0) {
      toast.warning(
        "Your shop will no longer appear in Customer discovery until another part is available with quantity above zero.",
      );
    }
  }

  function changeQuantity(id: string, next: number) {
    update.mutate(
      { id, quantity: next },
      {
        // The mutation already rolls the number back; this makes the failure visible.
        onError: () => toast.error("Couldn't update the stock count. It has been restored."),
      },
    );

    if (next === 0) {
      warnIfLastAvailable(id);
    }
  }

  return { changeQuantity, warnIfLastAvailable };
}
