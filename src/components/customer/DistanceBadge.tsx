import { MapPin, MapPinOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function DistanceBadge({ km, className }: { km: number | null | undefined; className?: string }) {
  if (km == null) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground",
          className,
        )}
      >
        <MapPinOff className="h-3 w-3 shrink-0" />
        Shop location not confirmed
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground", className)}>
      <MapPin className="h-3 w-3" />
      {km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}
    </span>
  );
}

export function StockBadge({ quantity, threshold = 5 }: { quantity: number; threshold?: number }) {
  if (quantity <= 0) {
    return <span className="rounded-full bg-destructive px-2 py-0.5 text-[10px] font-semibold text-destructive-foreground">Out of stock</span>;
  }
  if (quantity <= threshold) {
    return <span className="rounded-full bg-warning px-2 py-0.5 text-[10px] font-semibold text-warning-foreground">Low stock</span>;
  }
  return <span className="rounded-full bg-success px-2 py-0.5 text-[10px] font-semibold text-success-foreground">In stock</span>;
}
