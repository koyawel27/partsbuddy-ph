import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function FeaturedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-warning/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-warning-foreground",
        className,
      )}
    >
      <Star className="h-2.5 w-2.5 fill-current" />
      Featured
    </span>
  );
}

export function PremiumCrown({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("h-3.5 w-3.5 text-warning", className)}
      fill="currentColor"
      aria-hidden
    >
      <path d="M3 7l4 3 5-6 5 6 4-3-2 12H5L3 7z" />
    </svg>
  );
}