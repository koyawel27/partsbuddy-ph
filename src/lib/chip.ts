import { cn } from "@/lib/utils";

/**
 * Filter chip (docs/DESIGN_SYSTEM.md "Selected states"): white on a resting shadow when off,
 * petrol fill with white text when on. The chip is 36px tall and its hit area extends to 44px,
 * so give a scrolling row at least 4px of vertical padding or the extension is clipped.
 */
export function chipClass(selected: boolean, className?: string) {
  return cn(
    "relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[14px] font-semibold",
    "transition-colors duration-(--duration-quick) ease-standard",
    "after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "[&_svg]:h-[18px] [&_svg]:w-[18px] [&_svg]:shrink-0",
    selected
      ? "bg-primary text-primary-foreground"
      : "bg-card text-foreground shadow-rest hover:bg-hover",
    className,
  );
}
