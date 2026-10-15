import { memo, useId, useState } from "react";
import { ChevronDown, Map as MapIcon, MapPin } from "lucide-react";

import { LazyMapView } from "@/components/customer/LazyMapView";
import type { MapPin as MapPinType } from "@/components/customer/MapView";
import { PartResultCard } from "@/components/customer/PartResultCard";
import { EmptyState } from "@/components/EmptyState";
import { SearchEmpty } from "@/components/customer/SearchEmpty";
import { Notice } from "@/components/Notice";
import { CategoryIcon, type PartCategory } from "@/components/system/CategoryIcon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useScrolled } from "@/hooks/useScrolled";
import type { SearchRow } from "@/hooks/useSearchParts";
import { chipClass } from "@/lib/chip";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/lib/validation";

export type SearchSort = "nearest" | "price_asc" | "price_desc" | "newest";

type SearchPatch = {
  category?: string | undefined;
  condition?: string | undefined;
  radius?: number;
  sort?: SearchSort;
};

const RADII = [5, 10, 25, 50];
const DEFAULT_RADIUS = 25;

const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

const SORT_LABEL: Record<SearchSort, string> = {
  nearest: "Nearest first",
  newest: "Newest first",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
};

const MAP_HIDDEN_KEY = "partsph:search-map-hidden";

function readMapHidden() {
  try {
    return localStorage.getItem(MAP_HIDDEN_KEY) === "1";
  } catch {
    return false;
  }
}

function writeMapHidden(hidden: boolean) {
  try {
    if (hidden) localStorage.setItem(MAP_HIDDEN_KEY, "1");
    else localStorage.removeItem(MAP_HIDDEN_KEY);
  } catch {
    // Storage can be blocked; the choice then only lasts for this visit.
  }
}

const itemClass = "gap-2 data-[state=checked]:font-semibold";

export type SearchWorkspaceProps = {
  rows: SearchRow[];
  pins: MapPinType[];
  userLocation: { lat: number; lng: number } | null;
  hasLocation: boolean;
  /** The `view` URL param. "map" opens the workspace with the map showing. */
  view: "list" | "map";
  category?: string;
  condition?: string;
  radius: number;
  sortBy: SearchSort;
  sortOptions: readonly SearchSort[];
  activeFilterCount: number;
  countLabel: string;
  /** Shown under the count when distance can't be verified for every result. */
  distanceNote: string | null;
  /** The term the results are for, so an empty result can name it. */
  searchTerm: string;
  hasShortSearch: boolean;
  isLoading: boolean;
  isPlaceholderData: boolean;
  isError: boolean;
  isFetching: boolean;
  hasBlockingError: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onUpdate: (patch: SearchPatch) => void;
  onReset: () => void;
  onClearSearch: () => void;
  onRetry: () => void;
  onLoadMore: () => void;
};

/**
 * The Rider desktop Search workspace (lg and up): a filter chip bar, the results list and an inset
 * map side by side. Filters apply immediately, as they did in the old sidebar.
 *
 * The map is mounted only while it is showing and there are results to plot, and its code is
 * loaded on demand, so a list-only visit never loads Google Maps. The page owns the query, the
 * debounce and the analytics; this component only presents them.
 */
export function SearchWorkspace(props: SearchWorkspaceProps) {
  const {
    rows,
    pins,
    userLocation,
    hasLocation,
    view,
    category,
    condition,
    radius,
    sortBy,
    sortOptions,
    activeFilterCount,
    countLabel,
    distanceNote,
    searchTerm,
    hasShortSearch,
    isLoading,
    isPlaceholderData,
    isError,
    isFetching,
    hasBlockingError,
    hasNextPage,
    isFetchingNextPage,
    onUpdate,
    onReset,
    onClearSearch,
    onRetry,
    onLoadMore,
  } = props;

  const scrolled = useScrolled();
  const mapRegionId = useId();

  // A shared link with view=map opens the map; otherwise the Rider's last choice applies.
  const [mapOpen, setMapOpen] = useState(() => view === "map" || !readMapHidden());
  const [highlightedShopId, setHighlightedShopId] = useState<string | null>(null);

  function toggleMap() {
    const next = !mapOpen;
    setMapOpen(next);
    setHighlightedShopId(null);
    writeMapHidden(!next);
  }

  const canPlot = !hasShortSearch && !hasBlockingError && rows.length > 0;
  const categoryLabel = category ? CATEGORIES.find((c) => c.value === category)?.label : undefined;
  const conditionLabel = condition
    ? CONDITIONS.find((c) => c.value === condition)?.label
    : undefined;

  const listBody = hasShortSearch ? (
    <EmptyState title="Keep typing" description="Type at least 2 characters to search." />
  ) : isLoading ? (
    <div
      className={cn(mapOpen ? "flex flex-col gap-3" : "grid grid-cols-3 gap-4 xl:grid-cols-4")}
      aria-hidden
    >
      {Array.from({ length: mapOpen ? 5 : 6 }).map((_, i) => (
        <Skeleton key={i} className={cn("rounded-card", mapOpen ? "h-[116px]" : "h-[300px]")} />
      ))}
    </div>
  ) : hasBlockingError ? (
    <div role="alert">
      <Notice
        tone="error"
        title="Couldn't load parts"
        description="Check your connection and try this Search again."
        action={
          <Button type="button" variant="secondary" onClick={onRetry} disabled={isFetching}>
            {isFetching ? "Retrying..." : "Try again"}
          </Button>
        }
      />
    </div>
  ) : rows.length === 0 ? (
    <SearchEmpty
      query={searchTerm}
      category={category}
      filtersActive={activeFilterCount > 0}
      radius={radius}
      hasLocation={hasLocation}
      onClearFilters={onReset}
      onClearSearch={onClearSearch}
      onWiden={() => onUpdate({ radius: 50 })}
    />
  ) : (
    <>
      {isError && (
        <div role="status" className="mb-3">
          <Notice
            tone="error"
            title="Couldn't refresh results"
            description="Showing the last available results."
            action={
              <Button type="button" variant="secondary" onClick={onRetry} disabled={isFetching}>
                {isFetching ? "Retrying..." : "Retry"}
              </Button>
            }
          />
        </div>
      )}

      <ResultList
        rows={rows}
        layout={mapOpen ? "list" : "grid"}
        onHighlight={mapOpen ? setHighlightedShopId : undefined}
      />

      {hasNextPage && (
        <div className="mt-5 flex justify-center">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={onLoadMore}
            disabled={isFetchingNextPage}
            className="min-w-44"
          >
            {isFetchingNextPage ? "Loading..." : "Load more"}
          </Button>
        </div>
      )}
    </>
  );

  return (
    <div>
      <div
        className={cn(
          "sticky top-(--rider-desktop-nav-height) z-30 bg-background transition-shadow duration-(--duration-base) ease-standard",
          scrolled && "shadow-topbar",
        )}
      >
        <div className="rider-desktop-container flex h-(--rider-desktop-filterbar-height) items-center gap-2">
          <div role="group" aria-label="Filters" className="flex min-w-0 items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className={chipClass(!!category)}>
                  {categoryLabel ?? "Category"}
                  <ChevronDown aria-hidden className="-mr-1" />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="start" className="min-w-56">
                <DropdownMenuRadioGroup
                  value={category ?? "__all"}
                  onValueChange={(value) =>
                    onUpdate({ category: value === "__all" ? undefined : value })
                  }
                >
                  <DropdownMenuRadioItem value="__all" className={itemClass}>
                    All categories
                  </DropdownMenuRadioItem>

                  {CATEGORIES.map((c) => (
                    <DropdownMenuRadioItem key={c.value} value={c.value} className={itemClass}>
                      <CategoryIcon
                        category={c.value as PartCategory}
                        className="h-[18px] w-[18px] text-muted-foreground"
                      />
                      {c.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className={chipClass(!!condition)}>
                  {conditionLabel ?? "Condition"}
                  <ChevronDown aria-hidden className="-mr-1" />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="start" className="min-w-48">
                <DropdownMenuRadioGroup
                  value={condition ?? "__any"}
                  onValueChange={(value) =>
                    onUpdate({ condition: value === "__any" ? undefined : value })
                  }
                >
                  <DropdownMenuRadioItem value="__any" className={itemClass}>
                    Any condition
                  </DropdownMenuRadioItem>

                  {CONDITIONS.map((c) => (
                    <DropdownMenuRadioItem key={c.value} value={c.value} className={itemClass}>
                      {c.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className={chipClass(radius !== DEFAULT_RADIUS)}>
                  Within {radius} km
                  <ChevronDown aria-hidden className="-mr-1" />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="start" className="min-w-48">
                {!hasLocation && (
                  <DropdownMenuLabel className="max-w-56 whitespace-normal font-normal">
                    Location unavailable. Distance can't be verified until it's on.
                  </DropdownMenuLabel>
                )}

                <DropdownMenuRadioGroup
                  value={String(radius)}
                  onValueChange={(value) => onUpdate({ radius: Number(value) })}
                >
                  {RADII.map((r) => (
                    <DropdownMenuRadioItem key={r} value={String(r)} className={itemClass}>
                      Within {r} km
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {activeFilterCount > 0 && (
              <Button type="button" variant="ghost" size="sm" onClick={onReset}>
                Reset filters
              </Button>
            )}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className={chipClass(false)}>
                  <span className="text-muted-foreground">Sort</span>
                  {SORT_LABEL[sortBy]}
                  <ChevronDown aria-hidden className="-mr-1" />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="min-w-52">
                <DropdownMenuRadioGroup
                  value={sortBy}
                  onValueChange={(value) => onUpdate({ sort: value as SearchSort })}
                >
                  {sortOptions.map((option) => (
                    <DropdownMenuRadioItem key={option} value={option} className={itemClass}>
                      {SORT_LABEL[option]}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>

                {!hasLocation && (
                  <DropdownMenuLabel className="whitespace-normal font-normal">
                    Enable location to sort by nearest.
                  </DropdownMenuLabel>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              type="button"
              variant="subtle"
              size="sm"
              onClick={toggleMap}
              aria-expanded={mapOpen}
              aria-controls={mapRegionId}
            >
              <MapIcon aria-hidden />
              {mapOpen ? "Hide map" : "Show map"}
            </Button>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "rider-desktop-container grid items-start gap-6 pb-10 pt-2",
          mapOpen && "grid-cols-[minmax(0,7fr)_minmax(0,5fr)]",
        )}
      >
        <section aria-label="Search results" className="min-w-0">
          <div className="mb-3 min-h-10">
            <p className="text-name">{countLabel}</p>

            {isPlaceholderData && (
              <p aria-live="polite" className="mt-0.5 text-meta text-muted-foreground">
                Updating results...
              </p>
            )}

            {distanceNote && (
              <p className="mt-0.5 max-w-xl text-meta leading-relaxed text-muted-foreground">
                {distanceNote}
              </p>
            )}
          </div>

          {listBody}
        </section>

        {mapOpen && (
          <aside
            id={mapRegionId}
            aria-label="Map of shops in these results"
            className="sticky top-[calc(var(--rider-desktop-nav-height)+var(--rider-desktop-filterbar-height)+0.5rem)] h-[calc(100dvh-var(--rider-desktop-nav-height)-var(--rider-desktop-filterbar-height)-2rem)] min-h-[26rem] overflow-hidden rounded-card bg-surface-muted shadow-rest"
          >
            {canPlot ? (
              <LazyMapView
                pins={pins}
                userLocation={userLocation}
                highlightedShopId={highlightedShopId}
              />
            ) : isLoading ? (
              <Skeleton aria-hidden className="h-full w-full rounded-none" />
            ) : (
              <div className="grid h-full place-items-center px-6 text-center">
                <div className="max-w-xs text-muted-foreground">
                  <MapPin aria-hidden className="mx-auto h-6 w-6 text-primary" />
                  <p className="mt-2 text-meta">
                    {!hasShortSearch && !hasBlockingError && rows.length === 0
                      ? "No shops to show for this search."
                      : "Shops appear on the map when results load."}
                  </p>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

/**
 * Memoised so a hover (which changes only the highlighted pin) never re-renders every card.
 * Hovering or focusing a card highlights its shop on the map; leaving clears it.
 */
const ResultList = memo(function ResultList({
  rows,
  layout,
  onHighlight,
}: {
  rows: SearchRow[];
  layout: "list" | "grid";
  onHighlight?: (shopId: string | null) => void;
}) {
  return (
    <div
      className={cn(
        layout === "list" ? "flex flex-col gap-3" : "grid grid-cols-3 gap-4 xl:grid-cols-4",
      )}
    >
      {rows.map((r) => (
        <div
          key={r.part_id}
          className={layout === "grid" ? "h-full" : undefined}
          onMouseEnter={onHighlight ? () => onHighlight(r.shop_id) : undefined}
          onMouseLeave={onHighlight ? () => onHighlight(null) : undefined}
          onFocus={onHighlight ? () => onHighlight(r.shop_id) : undefined}
          onBlur={onHighlight ? () => onHighlight(null) : undefined}
        >
          <PartResultCard
            layout={layout}
            className={layout === "grid" ? "h-full" : undefined}
            partId={r.part_id}
            name={r.part_name}
            brand={r.part_brand}
            category={r.part_category}
            condition={r.part_condition}
            price={r.part_price}
            photoPath={r.part_photo_urls[0]}
            compatibleModels={r.part_compatible_models}
            quantity={r.part_quantity}
            shopName={r.shop_name}
            distanceKm={r.distance_km}
            isFeatured={r.is_featured}
          />
        </div>
      ))}
    </div>
  );
});
