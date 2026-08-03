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
      ? "text-warning bg-warning-soft"
      : tone === "success"
        ? "text-success bg-success-soft"
        : "text-primary bg-primary-soft";
  return (
    <Card className="flex-1 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase leading-tight tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-1.5 break-words text-[26px] font-bold leading-none tabular-nums text-foreground">
            {value}
          </p>
        </div>
        {Icon && (
          <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", toneClass)}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
    </Card>
  );
}