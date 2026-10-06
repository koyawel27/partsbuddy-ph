import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A tinted tile that holds a part photo (docs/DESIGN_SYSTEM.md "Photos"). Photos are
 * never framed and never carry a shadow; the card they sit on does. Size and aspect
 * come from `className`; the image inside should be `object-cover`, full size.
 */
export function PhotoTile({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-control bg-surface-muted",
        className,
      )}
    >
      {children}
    </div>
  );
}
