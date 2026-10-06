import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A grouped list on a resting card (docs/DESIGN_SYSTEM.md "Lines and borders"). Rows are
 * separated by hairlines that start where the row's text starts, not at the card edge:
 * pass `inset` as the width of a leading thumbnail or icon plus its gap.
 */
export function GroupedList({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-card bg-card shadow-rest", className)}>{children}</div>;
}

export function GroupedListItem({
  children,
  inset = 0,
  className,
}: {
  children: ReactNode;
  /** Pixels from the row's content edge to where the separator starts. */
  inset?: number;
  className?: string;
}) {
  return (
    <div
      style={{ "--grouped-inset": `${16 + inset}px` } as CSSProperties}
      className={cn(
        "relative px-4 py-3 not-first:before:absolute not-first:before:top-0 not-first:before:right-0 not-first:before:left-(--grouped-inset) not-first:before:border-t not-first:before:border-border not-first:before:content-['']",
        className,
      )}
    >
      {children}
    </div>
  );
}
