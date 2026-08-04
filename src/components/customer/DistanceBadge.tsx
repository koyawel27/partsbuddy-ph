import { AlertTriangle, CheckCircle2, MapPin, MapPinOff, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function DistanceBadge({ km, className }: { km: number | null | undefined; className?: string }) {
  if (km == null) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-1 text-[11px] font-medium text-muted-foreground",
          className,
        )}
      >
        <MapPinOff className="h-3 w-3 shrink-0" />
        Shop location not confirmed
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-1 text-[11px] font-semibold text-primary",
        className,
      )}
    >
      <MapPin className="h-3 w-3 shrink-0" />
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
 * Stock state is communicated with an icon + label, never colour alone.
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
  const base =
    "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold whitespace-nowrap";
  if (quantity <= 0) {
    return (
      <span className={cn(base, "bg-destructive-soft text-destructive", className)}>
        <XCircle className="h-3 w-3 shrink-0" />
        Out of stock
      </span>
    );
  }
  if (quantity <= threshold) {
    return (
      <span className={cn(base, "bg-warning-soft text-warning", className)}>
        <AlertTriangle className="h-3 w-3 shrink-0" />
        Low stock
      </span>
    );
  }
  return (
    <span className={cn(base, "bg-success-soft text-success", className)}>
      <CheckCircle2 className="h-3 w-3 shrink-0" />
      In stock
    </span>
  );
}
