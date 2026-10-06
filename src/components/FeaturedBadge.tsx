import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Featured placement and Premium are demo features until production billing exists
 * (docs/ROADMAP.md Phase 4), so they get a neutral treatment with no extra prominence.
 */
export function FeaturedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-tag bg-secondary px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground",
        className,
      )}
    >
      <Star className="h-3 w-3" aria-hidden />
      Featured
    </span>
  );
}

/** Takes the surrounding text colour, so it reads on the petrol header and on white alike. */
export function PremiumCrown({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("h-3.5 w-3.5 opacity-80", className)}
      fill="currentColor"
      aria-hidden
    >
      <path d="M3 7l4 3 5-6 5 6 4-3-2 12H5L3 7z" />
    </svg>
  );
}
