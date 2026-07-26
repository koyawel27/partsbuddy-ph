import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendIndicator } from "./TrendIndicator";

export function AnalyticsCard({
  label,
  value,
  icon: Icon,
  tone = "primary",
  trendPct,
  onClick,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: "primary" | "warning" | "success" | "muted";
  trendPct?: number | null;
  onClick?: () => void;
}) {
  const bg =
    tone === "warning"
      ? "bg-warning/15 text-warning-foreground"
      : tone === "success"
        ? "bg-success/10 text-success"
        : tone === "muted"
          ? "bg-muted text-muted-foreground"
          : "bg-primary/10 text-primary";
  return (
    <Card
      onClick={onClick}
      className={cn(
        "flex flex-col gap-2 p-3 shadow-sm",
        onClick && "cursor-pointer transition-transform active:scale-[0.98]",
      )}
    >
      <div className="flex items-center justify-between">
        <span className={cn("grid h-7 w-7 place-items-center rounded-lg", bg)}>
          <Icon className="h-3.5 w-3.5" />
        </span>
        {trendPct !== undefined && <TrendIndicator pct={trendPct ?? null} />}
      </div>
      <div>
        <p className="text-xl font-bold tabular-nums leading-tight">{value}</p>
        <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
      </div>
    </Card>
  );
}