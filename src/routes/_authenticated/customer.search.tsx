import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Filter, LayoutList, MapPin } from "lucide-react";
import { z } from "zod";
import { SearchBar } from "@/components/customer/SearchBar";
import { PartListCard } from "@/components/customer/PartListCard";
import { MapView, type MapPin as MapPinType } from "@/components/customer/MapView";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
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
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(term), 300);
    return () => clearTimeout(t);
  }, [term]);

  useEffect(() => {
    if (search.view !== "map") inputRef.current?.focus();
  }, [search.view]);

  const sortBy = loc.hasLocation ? search.sort : (search.sort === "nearest" ? "newest" : search.sort);

  const query = useSearchParts({
    query: debounced,
    lat: loc.location?.lat ?? null,
    lng: loc.location?.lng ?? null,
    radiusKm: search.radius,
    category: search.category ?? null,
    condition: search.condition ?? null,
    sortBy,
  });

  const rows = query.data?.pages.flat() ?? [];
  const distanceVerified =
    loc.hasLocation && rows.length > 0 && rows.every((r) => r.distance_km != null);
  const trackAppearances = useTrackSearchAppearances();
  useEffect(() => {
    if (rows.length > 0) trackAppearances(rows.map((r) => r.shop_id));
    // fire once per result set
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, search.category, search.condition, search.radius, sortBy]);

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

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col">
      <div className="sticky top-0 z-20 space-y-3 border-b border-border bg-card px-4 pb-3 pt-3">
        <SearchBar
          ref={inputRef}
          value={term}
          onChange={(v) => {
            setTerm(v);
            updateSearch({ q: v });
          }}
          loading={query.isFetching}
        />
        <div className="grid grid-cols-3 gap-2">
          <Select
            value={search.category ?? "__all"}
            onValueChange={(v) => updateSearch({ category: v === "__all" ? undefined : v })}
          >
            <SelectTrigger
              aria-label="Filter by category"
              className="h-9 w-full min-w-0 rounded-full px-3 text-xs [&>svg:last-child]:shrink-0"
            >
              <Filter className="h-3.5 w-3.5 shrink-0" />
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
              className="h-9 w-full min-w-0 rounded-full px-3 text-xs [&>svg:last-child]:shrink-0"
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
              className="h-9 w-full min-w-0 rounded-full px-3 text-xs [&>svg:last-child]:shrink-0"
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="no-scrollbar -mx-1 flex max-w-full gap-1 overflow-x-auto px-1"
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
                  "shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                  search.radius === r ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
                )}
              >
                {r} km
              </button>
            ))}
          </div>
          <div className="flex shrink-0 gap-1 rounded-full bg-secondary p-0.5">
            <button
              type="button"
              onClick={() => updateSearch({ view: "list" })}
              aria-pressed={search.view === "list"}
              className={cn(
                "flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold",
                search.view === "list" ? "bg-card text-foreground shadow" : "text-muted-foreground",
              )}
            >
              <LayoutList className="h-3.5 w-3.5 shrink-0" /> List
            </button>
            <button
              type="button"
              onClick={() => updateSearch({ view: "map" })}
              aria-pressed={search.view === "map"}
              className={cn(
                "flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold",
                search.view === "map" ? "bg-card text-foreground shadow" : "text-muted-foreground",
              )}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" /> Map
            </button>
          </div>
        </div>
      </div>

      {search.view === "map" ? (
        <div className="relative h-[calc(100vh-14rem)] w-full">
          <MapView pins={pins} userLocation={loc.location} />
        </div>
      ) : (
        <div className="px-4 pb-4 pt-4">
          <p className="text-xs font-medium text-foreground">
            {query.isLoading
              ? "Searching..."
              : distanceVerified
                ? `${rows.length} part${rows.length === 1 ? "" : "s"} found within ${search.radius}km`
                : `${rows.length} available part${rows.length === 1 ? "" : "s"} found`}
          </p>
          {!query.isLoading && rows.length > 0 && !distanceVerified && (
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              {loc.hasLocation
                ? "Some shops have not confirmed their location, so distance cannot be verified."
                : "Distance cannot be verified until you enable location."}
            </p>
          )}
          <div className="mt-4">
          {query.isLoading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <EmptyState
              title="No parts found"
              description="Try a broader search or increase your radius."
            />
          ) : (
            <>
              <div className="flex flex-col gap-3">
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
                  className="mt-4 w-full"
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
