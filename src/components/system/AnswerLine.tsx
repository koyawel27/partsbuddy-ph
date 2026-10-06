import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { StatusText } from "@/components/system/StatusText";
import { formatDistance } from "@/components/customer/DistanceBadge";

/**
 * The Rider's answer line: stock · distance (docs/DESIGN_SYSTEM.md "Answer line").
 *
 * - Freshness ("Updated today", "call first") is intentionally absent until stock
 *   confirmation exists (E4); `updated_at` changes on any write and is not a stock check.
 * - Low-stock wording appears only when the shop's threshold is known. Search results do
 *   not return it, so they show the plain count.
 * - Separators never dangle: a wrapped item starts its line without one.
 */
export function AnswerLine({
  quantity,
  lowStockThreshold,
  distanceKm,
  children,
  className,
}: {
  quantity?: number;
  lowStockThreshold?: number;
  distanceKm?: number | null;
  children?: ReactNode;
  className?: string;
}) {
  const items: ReactNode[] = [];
  if (quantity != null) {
    if (quantity <= 0) items.push(<StatusText tone="bad">Out of stock</StatusText>);
    else if (lowStockThreshold != null && quantity <= lowStockThreshold)
      items.push(<StatusText tone="warn">{`${quantity} left`}</StatusText>);
    else items.push(<StatusText tone="ok">{`${quantity} in stock`}</StatusText>);
  }
  if (distanceKm !== undefined) {
    items.push(
      <span className="tabular-nums">
        {distanceKm == null ? "Distance unavailable" : formatDistance(distanceKm)}
      </span>,
    );
  }
  if (children) items.push(children);

  return (
    <div
      className={cn(
        "-ml-3.5 flex flex-wrap items-center gap-y-0.5 text-[13px] text-muted-foreground [clip-path:inset(0_0_0_0.875rem)]",
        className,
      )}
    >
      {items.map((item, i) => (
        <span
          key={i}
          className="relative ml-3.5 inline-flex items-center [&:not(:first-child)]:before:absolute [&:not(:first-child)]:before:-left-[9px] [&:not(:first-child)]:before:text-foreground-tertiary [&:not(:first-child)]:before:content-['·']"
        >
          {item}
        </span>
      ))}
    </div>
  );
}
