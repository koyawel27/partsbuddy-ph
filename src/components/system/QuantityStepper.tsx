import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Revealed controls for a stepper inside a row that is a `group/row`: the buttons and the track
 * appear while the row is hovered or holds keyboard focus, and always on devices that cannot hover.
 */
const REVEAL_BUTTON =
  "opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 [@media(hover:none)]:opacity-100 disabled:opacity-0 group-hover/row:disabled:opacity-40 group-focus-within/row:disabled:opacity-40 [@media(hover:none)]:disabled:opacity-40";

const REVEAL_TRACK =
  "bg-transparent group-hover/row:bg-surface-muted group-focus-within/row:bg-surface-muted [@media(hover:none)]:bg-surface-muted";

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
  reveal = false,
  tabbable = true,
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
  /** Show the buttons only while the enclosing `group/row` is hovered or focused. */
  reveal?: boolean;
  /** Take the buttons out of the tab order (a table that manages focus per row). */
  tabbable?: boolean;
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
        reveal && REVEAL_TRACK,
        className,
      )}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={decrementDisabled}
        tabIndex={tabbable ? undefined : -1}
        aria-label={`Decrease quantity for ${label}`}
        className={cn(
          "grid cursor-pointer place-items-center rounded-[inherit] text-foreground transition-[background-color,opacity] duration-(--duration-quick) hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40",
          btn,
          reveal && REVEAL_BUTTON,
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
        tabIndex={tabbable ? undefined : -1}
        aria-label={`Increase quantity for ${label}`}
        className={cn(
          "grid cursor-pointer place-items-center rounded-[inherit] text-foreground transition-[background-color,opacity] duration-(--duration-quick) hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40",
          btn,
          reveal && REVEAL_BUTTON,
        )}
      >
        <Plus aria-hidden />
      </button>
    </span>
  );
}
