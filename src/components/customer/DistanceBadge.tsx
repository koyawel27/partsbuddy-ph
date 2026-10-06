import { MapPin, MapPinOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusText } from "@/components/system/StatusText";

/**
 * Distance is plain text with a pin, not a pill (docs/DESIGN_SYSTEM.md "Answer line").
 * A missing value can mean the Rider's location or the shop's is unknown, so the
 * wording does not blame either side.
 */
export function DistanceBadge({
  km,
  className,
}: {
  km: number | null | undefined;
  className?: string;
}) {
  if (km == null) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground",
          className,
        )}
      >
        <MapPinOff className="h-3.5 w-3.5 shrink-0" aria-hidden />
        Distance unavailable
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[12px] font-semibold tabular-nums text-foreground",
        className,
      )}
    >
      <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
      {formatDistance(km)}
    </span>
  );
}

/**
 * Display formatting only — the underlying distance value is never altered.
 * Anything that would round below 100 m reads as "Under 100 m" instead of "0 m".
 */
export function formatDistance(km: number) {
  const metres = km * 1000;
  if (metres < 100) return "Under 100 m";
  if (km < 1) return `${Math.round(metres / 10) * 10} m`;
  return `${km.toFixed(1)} km`;
}

/**
 * Stock state is a dot plus a word, never colour alone.
 */
export function StockBadge({
  quantity,
  threshold = 5,
  className,
}: {
  quantity: number;
  threshold?: number;
  className?: string;
}) {
  if (quantity <= 0) {
    return (
      <StatusText tone="bad" className={className}>
        Out of stock
      </StatusText>
    );
  }
  if (quantity <= threshold) {
    return (
      <StatusText tone="warn" className={className}>
        Low stock
      </StatusText>
    );
  }
  return (
    <StatusText tone="ok" className={className}>
      In stock
    </StatusText>
  );
}
