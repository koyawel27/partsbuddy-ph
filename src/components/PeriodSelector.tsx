import { cn } from "@/lib/utils";
import type { AnalyticsPeriod } from "@/hooks/useAnalytics";

const PERIODS: { value: AnalyticsPeriod; label: string }[] = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
];

/**
 * Segmented control (docs/DESIGN_SYSTEM.md "Selected states"): a petrol-filled segment with
 * white semibold text on a tint track. Segments are 44px tall for touch.
 */
export function PeriodSelector({
  value,
  onChange,
}: {
  value: AnalyticsPeriod;
  onChange: (v: AnalyticsPeriod) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Time period"
      className="inline-flex w-max rounded-touch bg-surface-muted p-1 lg:bg-card lg:shadow-rest"
    >
      {PERIODS.map((p) => (
        <button
          key={p.value}
          type="button"
          aria-pressed={value === p.value}
          onClick={() => onChange(p.value)}
          className={cn(
            "h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-control px-4 text-[14px] font-semibold lg:h-9 transition-colors duration-(--duration-quick) ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            value === p.value
              ? "bg-primary text-primary-foreground shadow-rest"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
