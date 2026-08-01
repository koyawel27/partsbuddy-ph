import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  tone?: "default" | "warning" | "success";
}) {
  const toneClass =
    tone === "warning"
      ? "text-warning-foreground bg-warning/20"
      : tone === "success"
        ? "text-success bg-success/10"
        : "text-primary bg-primary/10";
  return (
    <Card className="flex-1 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase leading-tight tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className="mt-1 break-words text-2xl font-bold tabular-nums">{value}</p>
        </div>
        {Icon && (
          <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", toneClass)}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
    </Card>
  );
}