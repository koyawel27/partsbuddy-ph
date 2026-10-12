import { useMemo, useRef } from "react";

import type { Part } from "@/hooks/useParts";
import { stockState } from "@/lib/stock-state";

export type QueueKind = "out" | "low" | "photo";

const KIND_RANK: Record<QueueKind, number> = { out: 0, low: 1, photo: 2 };

/**
 * The "Needs attention" queue on Today, shared by the phone and the desktop layouts so both apply
 * the same rules: out of stock first, then low, then parts with no photo.
 *
 * A part stays in the queue, in its first position, while the screen is open, even after the
 * seller restocks it. Its status text updates in place, so rows don't jump under the pointer as
 * + is clicked.
 */
export function useAttentionQueue(parts: Part[]) {
  const seen = useRef(new Map<string, QueueKind>());

  const queue = useMemo(() => {
    for (const part of parts) {
      if (seen.current.has(part.id)) continue;

      const state = stockState(part);

      if (state === "out") seen.current.set(part.id, "out");
      else if (state === "low") seen.current.set(part.id, "low");
      else if ((part.photo_urls?.length ?? 0) === 0) seen.current.set(part.id, "photo");
    }

    return parts
      .flatMap((part) => {
        const kind = seen.current.get(part.id);
        return kind ? [{ part, kind }] : [];
      })
      .sort(
        (a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind] || a.part.name.localeCompare(b.part.name),
      );
  }, [parts]);

  // The stock filter a "See all" link should open: the most urgent state present in the queue.
  const firstStockFilter = queue.some((item) => item.kind === "out")
    ? ("out" as const)
    : queue.some((item) => item.kind === "low")
      ? ("low" as const)
      : undefined;

  return { queue, firstStockFilter };
}
