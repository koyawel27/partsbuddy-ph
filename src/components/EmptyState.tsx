import type { ReactNode } from "react";
import { PackageOpen } from "lucide-react";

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
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card text-center ${
        compact ? "px-4 py-6" : "px-5 py-8 sm:px-6 sm:py-10"
      }`}
    >
      <div
        className={`grid place-items-center rounded-2xl bg-primary-soft text-primary ${
          compact ? "h-10 w-10" : "h-12 w-12"
        }`}
      >
        {icon ?? <PackageOpen className={compact ? "h-5 w-5" : "h-6 w-6"} />}
      </div>

      <h3
        className={`font-bold tracking-tight text-foreground ${
          compact ? "mt-3 text-sm" : "mt-4 text-[16px]"
        }`}
      >
        {title}
      </h3>

      {description && (
        <p
          className={`max-w-sm leading-relaxed text-muted-foreground ${
            compact ? "mt-1 text-xs" : "mt-1.5 text-[13px]"
          }`}
        >
          {description}
        </p>
      )}

      {action && <div className={compact ? "mt-4" : "mt-5"}>{action}</div>}
    </div>
  );
}
