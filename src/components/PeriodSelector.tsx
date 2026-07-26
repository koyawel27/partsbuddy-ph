import { cn } from "@/lib/utils";
import type { AnalyticsPeriod } from "@/hooks/useAnalytics";

const PERIODS: { value: AnalyticsPeriod; label: string }[] = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
];

export function PeriodSelector({
  value,
  onChange,
}: {
  value: AnalyticsPeriod;
  onChange: (v: AnalyticsPeriod) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-secondary p-0.5">
      {PERIODS.map((p) => (
        <button
          key={p.value}
          type="button"
          onClick={() => onChange(p.value)}
          className={cn(
            "rounded-full px-3 py-1 text-[11px] font-medium transition-colors",
            value === p.value ? "bg-card text-foreground shadow" : "text-muted-foreground",
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}