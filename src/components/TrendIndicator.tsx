import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function TrendIndicator({ pct }: { pct: number | null }) {
  if (pct == null) return <span className="text-[12px] text-foreground-tertiary">—</span>;
  const dir = pct > 0 ? "up" : pct < 0 ? "down" : "flat";
  const Icon = dir === "up" ? ArrowUp : dir === "down" ? ArrowDown : ArrowRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-[12px] font-semibold tabular-nums",
        dir === "up" && "text-success",
        dir === "down" && "text-destructive",
        dir === "flat" && "text-muted-foreground",
      )}
    >
      <Icon className="h-3 w-3" aria-hidden />
      {Math.abs(pct)}%
    </span>
  );
}
