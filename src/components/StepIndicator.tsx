import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Accessible multi-step progress indicator. State is conveyed by icon, text
 * and weight in addition to colour.
 */
export function StepIndicator({
  steps,
  current,
  className,
}: {
  steps: string[];
  current: number; // 1-based
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="meta-label text-muted-foreground">
        Step {current} of {steps.length}
      </p>
      <ol className="mt-2 flex items-start gap-2" role="list">
        {steps.map((label, i) => {
          const n = i + 1;
          const done = n < current;
          const active = n === current;
          return (
            <li key={label} className="min-w-0 flex-1">
              <div
                className={cn(
                  "h-1.5 w-full rounded-full",
                  done ? "bg-primary" : active ? "bg-primary" : "bg-border",
                )}
                aria-hidden
              />
              <div className="mt-2 flex items-center gap-1.5">
                <span
                  className={cn(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold",
                    done
                      ? "bg-primary text-primary-foreground"
                      : active
                        ? "border-2 border-primary bg-primary-soft text-primary"
                        : "border border-border bg-muted text-muted-foreground",
                  )}
                  aria-hidden
                >
                  {done ? <Check className="h-3 w-3" /> : n}
                </span>
                <span
                  className={cn(
                    "min-w-0 truncate text-[12px] leading-tight",
                    active ? "font-bold text-foreground" : "font-medium text-muted-foreground",
                  )}
                >
                  {label}
                </span>
              </div>
              <span className="sr-only">
                {done ? "Completed" : active ? "Current step" : "Not started"}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
