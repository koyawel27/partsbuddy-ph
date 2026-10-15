import type { ReactNode } from "react";
import { PackageOpen } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Empty states sit on a resting card (no outline). The icon is a plain petrol glyph,
 * never placed inside a tinted square.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-card bg-card text-center shadow-rest",
        compact ? "px-4 py-6" : "px-5 py-8 sm:px-6 sm:py-10",
      )}
    >
      <div
        className={cn(
          "grid place-items-center text-primary [&_svg]:shrink-0",
          compact ? "[&_svg]:h-6 [&_svg]:w-6" : "[&_svg]:h-7 [&_svg]:w-7",
        )}
        aria-hidden
      >
        {icon ?? <PackageOpen />}
      </div>

      <h3
        className={cn(
          "max-w-full break-words font-title tracking-tight text-foreground",
          compact ? "mt-2.5 text-sm" : "mt-3 text-[16px]",
        )}
      >
        {title}
      </h3>

      {description && (
        <p
          className={cn(
            "max-w-sm break-words leading-relaxed text-muted-foreground",
            compact ? "mt-1 text-xs" : "mt-1.5 text-[13px]",
          )}
        >
          {description}
        </p>
      )}

      {action && <div className={compact ? "mt-4" : "mt-5"}>{action}</div>}
    </div>
  );
}
