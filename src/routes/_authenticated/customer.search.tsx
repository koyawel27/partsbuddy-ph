import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { LayoutGrid, LayoutList, MapPin, SlidersHorizontal } from "lucide-react";
import { z } from "zod";
import { SearchBar } from "@/components/customer/SearchBar";
import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { PartListCard } from "@/components/customer/PartListCard";
import { PartProductCard } from "@/components/customer/PartProductCard";
import { MapView, type MapPin as MapPinType } from "@/components/customer/MapView";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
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
      {
        property: "og:description",
        content: "Search motorcycle parts by name, model, or category.",
      },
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

  const sortBy = loc.hasLocation ? search.sort : search.sort === "nearest" ? "newest" : search.sort;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState<string | undefined>(search.category);
  const [draftCondition, setDraftCondition] = useState<string | undefined>(search.condition);
  const [draftRadius, setDraftRadius] = useState(search.radius);
  const [draftSort, setDraftSort] = useState<z.infer<typeof searchSchema>["sort"]>(sortBy);
  const hasShortSearch = debounced.trim().length === 1;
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
    enabled: !hasShortSearch,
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
  }, [
    debounced,
    search.category,
    search.condition,
    search.radius,
    sortBy,
    query.isPlaceholderData,
  ]);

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
    navigate({
      search: (prev: z.infer<typeof searchSchema>) => ({ ...prev, ...patch }),
      replace: true,
    });
  }

  const activeFilterCount =
    Number(!!search.category) + Number(!!search.condition) + Number(search.radius !== 25);

  function openFilters() {
    setDraftCategory(search.category);
    setDraftCondition(search.condition);
    setDraftRadius(search.radius);
    setDraftSort(sortBy);
    setFiltersOpen(true);
  }

  function clearDraftFilters() {
    setDraftCategory(undefined);
    setDraftCondition(undefined);
    setDraftRadius(25);
    setDraftSort(loc.hasLocation ? "nearest" : "newest");
  }

  function applyDraftFilters() {
    updateSearch({
      category: draftCategory,
      condition: draftCondition,
      radius: draftRadius,
      sort: draftSort,
    });
    setFiltersOpen(false);
  }

  function resetDesktopFilters() {
    updateSearch({
      category: undefined,
      condition: undefined,
      radius: 25,
      sort: loc.hasLocation ? "nearest" : "newest",
    });
  }

  const countLabel = hasShortSearch
    ? "Keep typing..."
    : query.isLoading
      ? "Searching..."
      : distanceVerified
        ? `${rows.length} part${rows.length === 1 ? "" : "s"} within ${search.radius} km`
        : `${rows.length} available part${rows.length === 1 ? "" : "s"}`;

  const distanceNote = loc.hasLocation
    ? "Some shops have not confirmed their location, so distance cannot be verified."
    : "Enable location to verify distance.";

  const sortOptions = loc.hasLocation
    ? (["nearest", "newest", "price_asc", "price_desc"] as const)
    : (["newest", "price_asc", "price_desc"] as const);

  return (
    <>
      {/* ── Mobile / tablet (below lg): existing layout, unchanged ── */}
      <div
        className={cn(
          "flex flex-col lg:hidden",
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
          <div className="flex items-center gap-2">
            <SearchBar
              value={term}
              onChange={setTerm}
              loading={query.isFetching}
              className="min-w-0 flex-1"
            />
            <CustomerNotificationButton />
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={openFilters}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 text-[11px] font-bold text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={
                activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : "Filters"
              }
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] leading-none text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </button>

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
        </div>

        {search.view === "map" ? (
          <div className="relative min-h-0 flex-1 w-full">
            {hasShortSearch ? (
              <div className="grid h-full min-h-[280px] place-items-center bg-background px-6">
                <EmptyState
                  title="Keep typing"
                  description="Type at least 2 characters to search."
                />
              </div>
            ) : hasBlockingError ? (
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
                <p className="text-[13px] font-bold text-foreground">{countLabel}</p>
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
                    {distanceNote}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3">
              {hasShortSearch ? (
                <EmptyState
                  title="Keep typing"
                  description="Type at least 2 characters to search."
                />
              ) : query.isLoading ? (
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

      {/* ── Desktop (lg+): sticky filter sidebar + responsive result grid ── */}
      <div className="hidden items-start gap-6 px-6 py-6 lg:flex xl:gap-8 xl:px-8">
        <aside className="w-[250px] shrink-0 xl:w-[280px]">
          <div className="sticky top-20 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-foreground">
                Filters
              </h2>

              {activeFilterCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </div>

            <section className="mt-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  Distance
                </span>
                {!loc.hasLocation && (
                  <span className="text-[10px] font-medium text-muted-foreground">
                    Location unavailable
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Search radius">
                {RADII.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={search.radius === r}
                    onClick={() => updateSearch({ radius: r })}
                    className={cn(
                      "min-h-10 rounded-lg border px-2 text-[12px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      search.radius === r
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {r} km
                  </button>
                ))}
              </div>
            </section>

            <section className="mt-5">
              <label
                htmlFor="desktop-filter-category"
                className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground"
              >
                Category
              </label>
              <Select
                value={search.category ?? "__all"}
                onValueChange={(v) => updateSearch({ category: v === "__all" ? undefined : v })}
              >
                <SelectTrigger
                  id="desktop-filter-category"
                  aria-label="Filter by category"
                  className="h-10 w-full rounded-lg bg-background px-3 text-[13px]"
                >
                  <span className="min-w-0 flex-1 truncate text-left">
                    {search.category
                      ? (CATEGORIES.find((c) => c.value === search.category)?.label ?? "Category")
                      : "All categories"}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all">All categories</SelectItem>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </section>

            <section className="mt-5">
              <label
                htmlFor="desktop-filter-condition"
                className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground"
              >
                Condition
              </label>
              <Select
                value={search.condition ?? "__any"}
                onValueChange={(v) => updateSearch({ condition: v === "__any" ? undefined : v })}
              >
                <SelectTrigger
                  id="desktop-filter-condition"
                  aria-label="Filter by condition"
                  className="h-10 w-full rounded-lg bg-background px-3 text-[13px]"
                >
                  <span className="min-w-0 flex-1 truncate text-left">
                    {search.condition
                      ? (CONDITION_LABEL[search.condition] ?? search.condition)
                      : "Any condition"}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__any">Any condition</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="used">Used</SelectItem>
                  <SelectItem value="refurbished">Refurbished</SelectItem>
                </SelectContent>
              </Select>
            </section>

            <section className="mt-5">
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                Sort by
              </span>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Sort results">
                {sortOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={sortBy === option}
                    onClick={() => updateSearch({ sort: option })}
                    className={cn(
                      "min-h-10 rounded-lg border px-3 text-left text-[12px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      sortBy === option
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {SORT_LABEL[option]}
                  </button>
                ))}
              </div>
              {!loc.hasLocation && (
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  Enable location to sort by nearest.
                </p>
              )}
            </section>

            <Button
              type="button"
              variant="outline"
              className="mt-6 w-full rounded-lg"
              disabled={activeFilterCount === 0}
              onClick={resetDesktopFilters}
            >
              Reset filters
            </Button>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-foreground">{countLabel}</p>
              {query.isPlaceholderData && (
                <p
                  aria-live="polite"
                  className="mt-1 text-[11px] font-medium text-muted-foreground"
                >
                  Updating results...
                </p>
              )}
              {!query.isLoading && rows.length > 0 && !distanceVerified && (
                <p className="mt-1 max-w-[520px] text-[11px] leading-relaxed text-muted-foreground">
                  {distanceNote}
                </p>
              )}
            </div>

            <div
              className="flex items-center gap-1 rounded-lg border border-border bg-card p-1"
              role="group"
              aria-label="Result view"
            >
              <button
                type="button"
                onClick={() => updateSearch({ view: "list" })}
                aria-pressed={search.view === "list"}
                className={cn(
                  "inline-flex min-h-8 items-center gap-1.5 rounded-md px-3 text-[12px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  search.view === "list"
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {/* Desktop renders view "list" as a product grid; the label
                    describes what is shown, the param value is unchanged. */}
                <LayoutGrid className="h-3.5 w-3.5" /> Grid
              </button>
              <button
                type="button"
                onClick={() => updateSearch({ view: "map" })}
                aria-pressed={search.view === "map"}
                className={cn(
                  "inline-flex min-h-8 items-center gap-1.5 rounded-md px-3 text-[12px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  search.view === "map"
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <MapPin className="h-3.5 w-3.5" /> Map
              </button>
            </div>
          </div>

          <div className="mt-4">
            {hasShortSearch ? (
              <EmptyState title="Keep typing" description="Type at least 2 characters to search." />
            ) : query.isLoading ? (
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-[300px] animate-pulse rounded-2xl bg-muted" />
                ))}
              </div>
            ) : hasBlockingError ? (
              <div
                role="alert"
                className="rounded-2xl border border-border bg-card py-12 text-center"
              >
                <div className="mx-auto max-w-sm px-6">
                  <p className="text-sm font-bold text-foreground">Couldn't load parts</p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    Check your connection and try this Search again.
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
            ) : rows.length === 0 ? (
              <EmptyState
                title="No parts found"
                description="Try a broader search or increase your radius."
              />
            ) : search.view === "map" ? (
              <div className="relative h-[calc(100dvh-12rem)] min-h-[420px] overflow-hidden rounded-2xl border border-border">
                <MapView pins={pins} userLocation={loc.location} />
              </div>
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
                <div className="grid grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-4">
                  {rows.map((r) => (
                    <PartProductCard
                      key={r.part_id}
                      partId={r.part_id}
                      name={r.part_name}
                      brand={r.part_brand}
                      category={r.part_category}
                      condition={r.part_condition}
                      price={r.part_price}
                      photoPath={r.part_photo_urls[0]}
                      shopName={r.shop_name}
                      distanceKm={r.distance_km}
                      isFeatured={r.is_featured}
                    />
                  ))}
                </div>
                {query.hasNextPage && (
                  <div className="mt-5 flex justify-center">
                    <Button
                      onClick={() => query.fetchNextPage()}
                      disabled={query.isFetchingNextPage}
                      variant="outline"
                      className="min-w-44 rounded-lg"
                    >
                      {query.isFetchingNextPage ? "Loading..." : "Load more"}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </div>

      <Drawer open={filtersOpen} onOpenChange={setFiltersOpen} shouldScaleBackground={false}>
        <DrawerContent className="mx-auto max-h-[85dvh] w-full max-w-[var(--rider-shell-max-width)]">
          <DrawerHeader className="border-b border-border px-4 pb-4 pt-2 text-left">
            <DrawerTitle>Filter &amp; sort</DrawerTitle>
            <DrawerDescription>
              Refine the current Search. Changes apply only when you show results.
            </DrawerDescription>
          </DrawerHeader>

          <div className="overflow-y-auto px-4 py-4">
            <div className="space-y-5">
              <section>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  Category
                </label>
                <Select
                  value={draftCategory ?? "__all"}
                  onValueChange={(v) => setDraftCategory(v === "__all" ? undefined : v)}
                >
                  <SelectTrigger
                    aria-label="Filter by category"
                    className="h-11 w-full rounded-lg bg-card px-3 text-[13px]"
                  >
                    <span className="min-w-0 flex-1 truncate text-left">
                      {draftCategory
                        ? (CATEGORIES.find((c) => c.value === draftCategory)?.label ?? "Category")
                        : "All categories"}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__all">All categories</SelectItem>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </section>

              <section>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  Condition
                </label>
                <Select
                  value={draftCondition ?? "__any"}
                  onValueChange={(v) => setDraftCondition(v === "__any" ? undefined : v)}
                >
                  <SelectTrigger
                    aria-label="Filter by condition"
                    className="h-11 w-full rounded-lg bg-card px-3 text-[13px]"
                  >
                    <span className="min-w-0 flex-1 truncate text-left">
                      {draftCondition
                        ? (CONDITION_LABEL[draftCondition] ?? draftCondition)
                        : "Any condition"}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__any">Any condition</SelectItem>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="used">Used</SelectItem>
                    <SelectItem value="refurbished">Refurbished</SelectItem>
                  </SelectContent>
                </Select>
              </section>

              <section>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                    Distance
                  </span>
                  {!loc.hasLocation && (
                    <span className="text-[10px] font-medium text-muted-foreground">
                      Location unavailable
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-2" role="group" aria-label="Search radius">
                  {RADII.map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={draftRadius === r}
                      onClick={() => setDraftRadius(r)}
                      className={cn(
                        "min-h-11 rounded-lg border px-2 text-[12px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        draftRadius === r
                          ? "border-primary bg-primary-soft text-primary"
                          : "border-border bg-card text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {r} km
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  Sort by
                </span>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Sort results">
                  {(loc.hasLocation
                    ? (["nearest", "newest", "price_asc", "price_desc"] as const)
                    : (["newest", "price_asc", "price_desc"] as const)
                  ).map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={draftSort === option}
                      onClick={() => setDraftSort(option)}
                      className={cn(
                        "min-h-11 rounded-lg border px-3 text-left text-[12px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        draftSort === option
                          ? "border-primary bg-primary-soft text-primary"
                          : "border-border bg-card text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {SORT_LABEL[option]}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <DrawerFooter className="grid grid-cols-2 gap-2 border-t border-border bg-background px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
            <Button
              type="button"
              variant="outline"
              className="min-h-11 rounded-lg"
              onClick={clearDraftFilters}
            >
              Clear all
            </Button>
            <Button type="button" className="min-h-11 rounded-lg" onClick={applyDraftFilters}>
              Show results
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
