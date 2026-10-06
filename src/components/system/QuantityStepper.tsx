import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Tonal −/+ stepper (docs/DESIGN_SYSTEM.md "Steppers"). Presentational only: the caller
 * owns the value and the update. `touch` is for phones and tablets; `compact` is the
 * Owner desktop table size.
 */
export function QuantityStepper({
  value,
  label,
  onDecrement,
  onIncrement,
  decrementDisabled,
  incrementDisabled,
  size = "touch",
  className,
}: {
  value: number;
  /** Names the item, e.g. the part name, for the buttons' accessible labels. */
  label: string;
  onDecrement: () => void;
  onIncrement: () => void;
  decrementDisabled?: boolean;
  incrementDisabled?: boolean;
  size?: "touch" | "compact";
  className?: string;
}) {
  const btn =
    size === "touch"
      ? "h-11 w-11 [&_svg]:h-[18px] [&_svg]:w-[18px]"
      : "h-7 w-7 [&_svg]:h-3.5 [&_svg]:w-3.5";
  return (
    <span
      className={cn(
        "inline-flex items-center bg-surface-muted",
        size === "touch" ? "rounded-touch" : "rounded-[8px]",
        className,
      )}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={decrementDisabled}
        aria-label={`Decrease quantity for ${label}`}
        className={cn(
          "grid cursor-pointer place-items-center rounded-[inherit] text-foreground transition-colors duration-(--duration-quick) hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40",
          btn,
        )}
      >
        <Minus aria-hidden />
      </button>
      <span
        className={cn(
          "min-w-7 text-center font-bold tabular-nums text-foreground",
          size === "touch" ? "text-base" : "text-sm",
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={incrementDisabled}
        aria-label={`Increase quantity for ${label}`}
        className={cn(
          "grid cursor-pointer place-items-center rounded-[inherit] text-foreground transition-colors duration-(--duration-quick) hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40",
          btn,
        )}
      >
        <Plus aria-hidden />
      </button>
    </span>
  );
}
