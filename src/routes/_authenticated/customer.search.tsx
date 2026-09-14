import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Filter, LayoutList, MapPin, SlidersHorizontal } from "lucide-react";
import { z } from "zod";
import { SearchBar } from "@/components/customer/SearchBar";
import { PartListCard } from "@/components/customer/PartListCard";
import { MapView, type MapPin as MapPinType } from "@/components/customer/MapView";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger,
} from "@/components/ui/select";
import { useSearchParts } from "@/hooks/useSearchParts";
import { useUserLocation } from "@/hooks/useUserLocation";
import { CATEGORIES } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { useTrackSearchAppearances } from "@/hooks/useTrackEvent";

const searchSchema = z.object({
  q: z.string().catch(""),
  category: z.string().optional(),
  condition: z.string().optional(),
  radius: z.coerce.number().catch(25),
  sort: z.enum(["nearest", "price_asc", "price_desc", "newest"]).catch("nearest"),
  view: z.enum(["list", "map"]).catch("list"),
});

export const Route = createFileRoute("/_authenticated/customer/search")({
  head: () => ({
    meta: [
      { title: "Search Parts — PartsPH" },
      { name: "description", content: "Search motorcycle parts by name, model, or category." },
      { property: "og:title", content: "Search Parts — PartsPH" },
      { property: "og:description", content: "Search motorcycle parts by name, model, or category." },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (s: Partial<z.infer<typeof searchSchema>>) => searchSchema.parse(s),
  component: SearchPage,
});

const RADII = [5, 10, 25, 50];

const CONDITION_LABEL: Record<string, string> = {
  new: "New",
  used: "Used",
  refurbished: "Refurb.",
};
const SORT_LABEL: Record<string, string> = {
  nearest: "Nearest",
  newest: "Newest",
  price_asc: "Price ↑",
  price_desc: "Price ↓",
};

function SearchPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/customer/search" });
  const loc = useUserLocation();
  const [term, setTerm] = useState(search.q);
  const [debounced, setDebounced] = useState(search.q);
  const previousUrlQRef = useRef(search.q);
  const pendingLocalQRef = useRef<string | null>(null);
  const suppressUrlWriteRef = useRef(false);

  // Only react when URL q itself changes. Local keystrokes must never be
  // treated as an external URL change, otherwise the controlled input would
  // immediately be reset back to the old URL value.
  useEffect(() => {
    if (previousUrlQRef.current === search.q) return;
    previousUrlQRef.current = search.q;

    // This URL change is the acknowledgement of our own debounced write.
    if (pendingLocalQRef.current === search.q) {
      pendingLocalQRef.current = null;
      return;
    }

    // Browser navigation or an incoming Search URL is authoritative.
    suppressUrlWriteRef.current = true;
    setTerm(search.q);
    setDebounced(search.q);
  }, [search.q]);

  // The visible input updates immediately. Result fetching and URL q settle
  // after the existing 300 ms debounce.
  useEffect(() => {
    const t = setTimeout(() => setDebounced(term), 300);
    return () => clearTimeout(t);
  }, [term]);

  useEffect(() => {
    if (suppressUrlWriteRef.current) {
      suppressUrlWriteRef.current = false;
      return;
    }
    if (debounced === search.q) return;
    if (pendingLocalQRef.current === debounced) return;

    pendingLocalQRef.current = debounced;
    navigate({
      search: (prev: z.infer<typeof searchSchema>) => ({ ...prev, q: debounced }),
      replace: true,
    });
  }, [debounced, navigate, search.q]);

  const sortBy = loc.hasLocation ? search.sort : (search.sort === "nearest" ? "newest" : search.sort);

  const query = useSearchParts({
    query: debounced,
    lat: loc.location?.lat ?? null,
    lng: loc.location?.lng ?? null,
    radiusKm: search.radius,
    category: search.category ?? null,
    condition: search.condition ?? null,
    sortBy,
    // The list stays lightweight and paginated. Map mode asks for a wider
    // first page so pins represent the active search rather than only the
    // first 20 list rows.
    pageSize: search.view === "map" ? 100 : 20,
  });

  const rows = query.data?.pages.flat() ?? [];
  const hasBlockingError = query.isError && rows.length === 0;
  const distanceVerified =
    loc.hasLocation && rows.length > 0 && rows.every((r) => r.distance_km != null);
  const trackAppearances = useTrackSearchAppearances();
  useEffect(() => {
    if (!query.isPlaceholderData && rows.length > 0) {
      trackAppearances(rows.map((r) => r.shop_id));
    }
    // Fire only after the real result set for this Search state arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, search.category, search.condition, search.radius, sortBy, query.isPlaceholderData]);

  const pins: MapPinType[] = (() => {
    const map = new Map<string, MapPinType>();
    for (const r of rows) {
      if (r.shop_latitude == null || r.shop_longitude == null) continue;
      const existing = map.get(r.shop_id);
      if (existing) existing.partCount += 1;
      else
        map.set(r.shop_id, {
          shopId: r.shop_id,
          name: r.shop_name,
          lat: r.shop_latitude,
          lng: r.shop_longitude,
          distanceKm: r.distance_km,
          partCount: 1,
        });
    }
    return Array.from(map.values());
  })();

  function updateSearch(patch: Partial<z.infer<typeof searchSchema>>) {
    navigate({ search: (prev: z.infer<typeof searchSchema>) => ({ ...prev, ...patch }), replace: true });
  }

  const categoryLabel = search.category
    ? (CATEGORIES.find((c) => c.value === search.category)?.label ?? "Category")
    : "Category";

  const activeFilterCount = Number(!!search.category) + Number(!!search.condition);

  return (
    <div
      className={cn(
        "flex flex-col",
        search.view === "map"
          ? "overflow-hidden"
          : "min-h-[calc(100dvh-var(--rider-bottom-nav-height))]",
      )}
      style={
        search.view === "map"
          ? {
              height:
                "calc(100dvh - var(--rider-bottom-nav-height) - env(safe-area-inset-bottom))",
            }
          : undefined
      }
    >
      <div className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 pb-3 pt-3 backdrop-blur-md">
        <SearchBar
          value={term}
          onChange={setTerm}
          loading={query.isFetching}
        />

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              Filters
            </p>
            {activeFilterCount > 0 && (
              <span className="text-[10px] font-bold text-primary">
                {activeFilterCount} active
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => updateSearch({ view: "list" })}
              aria-pressed={search.view === "list"}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 border-b-2 px-1 text-[11px] font-bold transition-colors",
                search.view === "list"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground",
              )}
            >
              <LayoutList className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => updateSearch({ view: "map" })}
              aria-pressed={search.view === "map"}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 border-b-2 px-1 text-[11px] font-bold transition-colors",
                search.view === "map"
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground",
              )}
            >
              <MapPin className="h-3.5 w-3.5" /> Map
            </button>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2 sm:max-w-[560px]">
          <Select
            value={search.category ?? "__all"}
            onValueChange={(v) => updateSearch({ category: v === "__all" ? undefined : v })}
          >
            <SelectTrigger
              aria-label="Filter by category"
              className="h-9 w-full min-w-0 rounded-lg bg-card px-2.5 text-[11px] [&>svg:last-child]:shrink-0"
            >
              <Filter className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="min-w-0 flex-1 truncate text-left">{categoryLabel}</span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={search.condition ?? "__any"}
            onValueChange={(v) => updateSearch({ condition: v === "__any" ? undefined : v })}
          >
            <SelectTrigger
              aria-label="Filter by condition"
              className="h-9 w-full min-w-0 rounded-lg bg-card px-2.5 text-[11px] [&>svg:last-child]:shrink-0"
            >
              <span className="min-w-0 flex-1 truncate text-left">
                {search.condition ? (CONDITION_LABEL[search.condition] ?? search.condition) : "Condition"}
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__any">Any condition</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="used">Used</SelectItem>
              <SelectItem value="refurbished">Refurbished</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v) => updateSearch({ sort: v as z.infer<typeof searchSchema>["sort"] })}>
            <SelectTrigger
              aria-label="Sort results"
              className="h-9 w-full min-w-0 rounded-lg bg-card px-2.5 text-[11px] [&>svg:last-child]:shrink-0"
            >
              <span className="min-w-0 flex-1 truncate text-left">{SORT_LABEL[sortBy] ?? "Sort"}</span>
            </SelectTrigger>
            <SelectContent>
              {loc.hasLocation && <SelectItem value="nearest">Nearest</SelectItem>}
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price_asc">Price: Low → High</SelectItem>
              <SelectItem value="price_desc">Price: High → Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-2 flex items-center gap-3 sm:max-w-[560px]">
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
            Distance
          </span>
          <div
            className="grid min-w-0 flex-1 grid-cols-4 gap-1"
            role="group"
            aria-label="Search radius"
          >
            {RADII.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={search.radius === r}
                onClick={() => updateSearch({ radius: r })}
                className={cn(
                  "min-h-9 border-b-2 px-1 text-[11px] font-bold transition-colors",
                  search.radius === r
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>
      </div>

      {search.view === "map" ? (
        <div className="relative min-h-0 flex-1 w-full">
          {hasBlockingError ? (
            <div
              role="alert"
              className="grid h-full min-h-[280px] place-items-center bg-background px-6 text-center"
            >
              <div className="max-w-sm">
                <p className="text-sm font-bold text-foreground">Couldn't load map results</p>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Check your connection and try loading the current Search again.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4 rounded-lg"
                  onClick={() => query.refetch()}
                  disabled={query.isFetching}
                >
                  {query.isFetching ? "Retrying..." : "Try again"}
                </Button>
              </div>
            </div>
          ) : (
            <MapView pins={pins} userLocation={loc.location} />
          )}
        </div>
      ) : (
        <div className="px-4 pb-4 pt-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[13px] font-bold text-foreground">
                {query.isLoading
                  ? "Searching..."
                  : distanceVerified
                    ? `${rows.length} part${rows.length === 1 ? "" : "s"} within ${search.radius} km`
                    : `${rows.length} available part${rows.length === 1 ? "" : "s"}`}
              </p>
              {query.isPlaceholderData && (
                <p
                  aria-live="polite"
                  className="mt-1 text-[11px] font-medium text-muted-foreground"
                >
                  Updating results...
                </p>
              )}
              {!query.isLoading && rows.length > 0 && !distanceVerified && (
                <p className="mt-1 max-w-[340px] text-[11px] leading-relaxed text-muted-foreground">
                  {loc.hasLocation
                    ? "Some shops have not confirmed their location, so distance cannot be verified."
                    : "Enable location to verify distance."}
                </p>
              )}
            </div>
          </div>

          <div className="mt-3">
            {query.isLoading ? (
              <div className="border-y border-border">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[116px] animate-pulse border-b border-border bg-muted/60 last:border-b-0"
                  />
                ))}
              </div>
            ) : hasBlockingError ? (
              <div role="alert" className="border-y border-border py-5">
                <p className="text-[13px] font-bold text-foreground">Couldn't load parts</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  Check your connection and try this Search again.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3 rounded-lg"
                  onClick={() => query.refetch()}
                  disabled={query.isFetching}
                >
                  {query.isFetching ? "Retrying..." : "Try again"}
                </Button>
              </div>
            ) : rows.length === 0 ? (
              <EmptyState
                title="No parts found"
                description="Try a broader search or increase your radius."
              />
            ) : (
              <>
                {query.isError && (
                  <div
                    role="status"
                    className="mb-3 border-l-2 border-destructive bg-destructive/5 px-3 py-2.5"
                  >
                    <p className="text-[12px] font-bold text-foreground">
                      Couldn't refresh results
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-3">
                      <p className="text-[11px] leading-relaxed text-muted-foreground">
                        Showing the last available results.
                      </p>
                      <button
                        type="button"
                        onClick={() => query.refetch()}
                        disabled={query.isFetching}
                        className="min-h-9 shrink-0 px-1 text-[11px] font-bold text-destructive disabled:opacity-60"
                      >
                        {query.isFetching ? "Retrying..." : "Retry"}
                      </button>
                    </div>
                  </div>
                )}
                <div className="flex flex-col divide-y divide-border border-y border-border">
                  {rows.map((r) => (
                    <PartListCard
                      key={r.part_id}
                      partId={r.part_id}
                      name={r.part_name}
                      brand={r.part_brand}
                      category={r.part_category}
                      price={r.part_price}
                      photoPath={r.part_photo_urls[0]}
                      shopName={r.shop_name}
                      distanceKm={r.distance_km}
                      condition={r.part_condition}
                      isFeatured={r.is_featured}
                    />
                  ))}
                </div>
                {query.hasNextPage && (
                  <Button
                    onClick={() => query.fetchNextPage()}
                    disabled={query.isFetchingNextPage}
                    variant="outline"
                    className="mt-4 w-full rounded-lg"
                  >
                    {query.isFetchingNextPage ? "Loading..." : "Load more"}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
