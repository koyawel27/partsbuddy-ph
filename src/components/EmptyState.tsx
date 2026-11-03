import type { ReactNode } from "react";
import { PackageOpen } from "lucide-react";
import { BoltPinIllustration } from "@/components/brand/Partrove";
import { cn } from "@/lib/utils";

/**
 * Empty states sit on a resting card (no outline). The icon is a plain Primary Black glyph,
 * never placed inside a tinted square.
 *
 * `illustration` swaps the glyph for the Bolt Pin on its soft disc. It is for the friendly,
 * nothing-here-yet moments (first use, "all caught up", no saved shops), where a little brand
 * warmth helps. Errors, not-found and filtered "no match" states keep the plain glyph, so
 * colour never softens a problem.
 */
export function EmptyState({
  icon,
  illustration = false,
  title,
  description,
  action,
  compact = false,
}: {
  icon?: ReactNode;
  illustration?: boolean;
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
      {illustration ? (
        <BoltPinIllustration size={compact ? "sm" : "md"} />
      ) : (
        <div
          className={cn(
            "grid place-items-center text-primary [&_svg]:shrink-0",
            compact ? "[&_svg]:h-6 [&_svg]:w-6" : "[&_svg]:h-7 [&_svg]:w-7",
          )}
          aria-hidden
        >
          {icon ?? <PackageOpen />}
        </div>
      )}

      <h3
        className={cn(
          "max-w-full break-words font-title tracking-tight text-foreground",
          compact ? "mt-3 text-sm" : "mt-4 text-[16px]",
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
