import { SearchX } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/validation";

const WIDEST_RADIUS = 50;

/**
 * "No parts found" for Rider Search. It says only what the Search returned (no available parts
 * matched), names what narrowed it, and offers the changes that can actually widen it: clearing
 * the filters, clearing the term, or searching a wider radius. Nothing implies stock exists.
 */
export function SearchEmpty({
  query,
  category,
  filtersActive,
  radius,
  hasLocation,
  onClearFilters,
  onClearSearch,
  onWiden,
  compact = false,
}: {
  query: string;
  category?: string;
  /** A category, a condition or a non-default radius is set. */
  filtersActive: boolean;
  radius: number;
  hasLocation: boolean;
  onClearFilters: () => void;
  onClearSearch: () => void;
  onWiden: () => void;
  compact?: boolean;
}) {
  const term = query.trim();
  const categoryLabel = category ? CATEGORIES.find((c) => c.value === category)?.label : undefined;
  const where = hasLocation ? `within ${radius} km` : "right now";

  const title = term
    ? `No parts found for “${term}”`
    : filtersActive
      ? categoryLabel
        ? `No ${categoryLabel.toLowerCase()} parts found`
        : "No parts match these filters"
      : "No parts found";

  const description = filtersActive
    ? `No available parts match your filters ${where}. Clear them to see more.`
    : term
      ? `No available parts match that search ${where}. Check the spelling or try a shorter term.`
      : `No available parts are listed ${where}.`;

  const actions: { key: string; label: string; onClick: () => void }[] = [];
  if (filtersActive)
    actions.push({ key: "filters", label: "Clear filters", onClick: onClearFilters });
  if (term) actions.push({ key: "search", label: "Clear search", onClick: onClearSearch });
  if (hasLocation && radius < WIDEST_RADIUS) {
    actions.push({ key: "wider", label: `Search within ${WIDEST_RADIUS} km`, onClick: onWiden });
  }
  const shown = actions.slice(0, 2);

  return (
    <EmptyState
      icon={<SearchX />}
      title={title}
      description={description}
      compact={compact}
      action={
        shown.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-2">
            {shown.map((item, index) => (
              <Button
                key={item.key}
                type="button"
                variant={index === 0 ? "default" : "subtle"}
                onClick={item.onClick}
              >
                {item.label}
              </Button>
            ))}
          </div>
        ) : undefined
      }
    />
  );
}
