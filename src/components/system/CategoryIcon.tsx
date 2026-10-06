import type { ReactNode } from "react";
import type { PartFormValues } from "@/lib/validation";
import { cn } from "@/lib/utils";

export type PartCategory = PartFormValues["category"];

/**
 * Purpose-drawn parts icons on the 24px grid (docs/DESIGN_SYSTEM.md "Icons"). They
 * carry the `lucide` class so they share the global 1.75 stroke with every other icon.
 * Keys match the `category` enum in src/lib/validation.ts; `scooter` is the Rider mark.
 */
const GLYPHS: Record<PartCategory | "scooter", ReactNode> = {
  scooter: (
    <>
      <circle cx="6" cy="17" r="3" />
      <circle cx="18.5" cy="17" r="3" />
      <path d="M9 17h5.4c.8 0 1.5-.5 1.8-1.3L18.3 9" />
      <path d="M17.3 5.5l1 3.6 1 7.9" />
      <path d="M15.5 5.5h3.6" />
      <path d="M3.6 14c.4-2.2 2-3.6 4-3.6h3.6l1 3.6" />
    </>
  ),
  engine: (
    <>
      <path d="M7 4h10v7.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 11.5z" />
      <path d="M7 6.8h10M7 8.9h10" />
      <path d="M10.8 13l-.8 4.7M13.2 13l.8 4.7" />
      <circle cx="12" cy="19.6" r="2.1" />
    </>
  ),
  electrical: (
    <>
      <path d="M12 2.5v2" />
      <path d="M10.5 4.5h3V11h-3z" />
      <path d="M10.5 6.7h3M10.5 8.8h3" />
      <path d="M8.5 11h7v3h-7z" />
      <path d="M10 14h4v4.5h-4z" />
      <path d="M10 15.6l4-.7M10 17.2l4-.7" />
      <path d="M12 18.5v2h2.6v-1.4" />
    </>
  ),
  body: (
    <>
      <path d="M3.5 14.5a8.5 8.5 0 0 1 17 0h-3a5.5 5.5 0 0 0-11 0z" />
      <path d="M8 21a4 4 0 0 1 8 0" />
      <path d="M12 6v2.5" />
    </>
  ),
  suspension: (
    <>
      <circle cx="12" cy="3.8" r="1.6" />
      <path d="M12 5.4v2" />
      <path d="M8.5 7.5l7 1.5-7 1.5 7 1.5-7 1.5 7 1.5" />
      <path d="M10.2 15h3.6v3.6h-3.6z" />
      <circle cx="12" cy="20.3" r="1.6" />
    </>
  ),
  brakes: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="2.4" />
      <circle cx="12" cy="6.6" r=".5" />
      <circle cx="16.7" cy="9.3" r=".5" />
      <circle cx="16.7" cy="14.7" r=".5" />
      <circle cx="12" cy="17.4" r=".5" />
      <circle cx="7.3" cy="14.7" r=".5" />
      <circle cx="7.3" cy="9.3" r=".5" />
      <path d="M15.4 2.6a9.7 9.7 0 0 1 6 6l-3 1.1a6.6 6.6 0 0 0-4.1-4.1z" />
    </>
  ),
  tires: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5.4" />
      <circle cx="12" cy="12" r="1.5" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  accessories: (
    <>
      <path d="M4 16.2C4 9.9 7.8 5 13.2 5c4.2 0 7.3 3.3 7.3 7.5v4.7H9.2L7.4 19.6H4z" />
      <path d="M12.6 9h7.8v3.7h-6.8a1 1 0 0 1-1-1z" />
    </>
  ),
  consumables: (
    <>
      <path d="M12 3.5c3.3 4.4 5.6 7.7 5.6 10.7a5.6 5.6 0 0 1-11.2 0C6.4 11.2 8.7 7.9 12 3.5z" />
      <path d="M8.9 15h6.2" />
    </>
  ),
  other: (
    <path d="M14.6 6.3a4.1 4.1 0 0 0-5.3 5.3L4 16.9 7.1 20l5.3-5.3a4.1 4.1 0 0 0 5.3-5.3l-2.6 2.6-2.3-.6-.6-2.3z" />
  ),
};

/** Decorative: it always sits next to a visible category name, so it is hidden from assistive tech. */
export function CategoryIcon({
  category,
  className,
}: {
  category: PartCategory | "scooter";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      className={cn("lucide h-6 w-6 shrink-0", className)}
    >
      {GLYPHS[category] ?? GLYPHS.other}
    </svg>
  );
}
