import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/customer/SearchBar";
import { CategoryChips } from "@/components/customer/CategoryChips";
import { ShopCard } from "@/components/customer/ShopCard";
import { PartListCard } from "@/components/customer/PartListCard";
import { EmptyState } from "@/components/EmptyState";
import { useUserLocation } from "@/hooks/useUserLocation";
import { useNearbyShops, useRecentParts } from "@/hooks/useSearchParts";

export const Route = createFileRoute("/_authenticated/customer/")({
  head: () => ({
    meta: [
      { title: "Find Parts — PartsPH" },
      { name: "description", content: "Search motorcycle parts and shops near you." },
      { property: "og:title", content: "PartsPH — Find Parts" },
      { property: "og:description", content: "Search motorcycle parts and shops near you." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CustomerHome,
});

function CustomerHome() {
  const loc = useUserLocation();
  const lat = loc.location?.lat ?? null;
  const lng = loc.location?.lng ?? null;
  const shops = useNearbyShops(lat, lng);
  const recent = useRecentParts(lat, lng);
  const refreshing = shops.isFetching || recent.isFetching;

  function refreshDiscovery() {
    shops.refetch();
    recent.refetch();
  }

  return (
    <div className="flex flex-col gap-5 pb-6">
      <header className="bg-primary px-4 pb-6 pt-6 text-primary-foreground">
        <div className="flex items-center gap-2 text-xs opacity-90">
          <MapPin className="h-3.5 w-3.5" />
          <span>
            {loc.hasLocation
              ? "Near you"
              : loc.status === "prompting"
                ? "Detecting location..."
                : "Location not set"}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-bold leading-tight">Find parts near you</h1>
        <div className="mt-4">
          <Link
            to="/customer/search"
            search={{ q: "", view: "list" }}
            aria-label="Open search"
            className="block"
          >
            <SearchBar value="" onChange={() => {}} placeholder="Search parts, brands, or models..." />
          </Link>
        </div>
      </header>

      {!loc.hasLocation && loc.status !== "prompting" && (
        <section className="px-4">
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-sm font-semibold">Enable location</p>
            <p className="mt-1 text-xs text-muted-foreground">
              We use your location only to sort by distance. It's never stored.
            </p>
            <Button className="mt-3 h-9 w-full" onClick={loc.request}>
              Enable location
            </Button>
          </div>
        </section>
      )}

      <section className="px-4">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Categories
        </h2>
        <CategoryChips />
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between px-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Shops with available parts
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={refreshDiscovery}
              disabled={refreshing}
              aria-label="Refresh discovery results"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link to="/customer/map" className="text-xs font-medium text-primary">
              Map view
            </Link>
          </div>
        </div>
        {shops.isLoading ? (
          <SkeletonRow />
        ) : shops.data && shops.data.length > 0 ? (
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {shops.data.map((s) => (
              <ShopCard
                key={s.shop_id}
                shopId={s.shop_id}
                name={s.shop_name}
                logoUrl={s.shop_logo_url}
                distanceKm={s.distance_km}
                partCount={s.part_count}
                isVerified={s.shop_is_verified}
              />
            ))}
          </div>
        ) : (
          <div className="px-4">
            <p className="text-xs text-muted-foreground">
              No shops with available parts were found nearby.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try again later or expand your search.
            </p>
          </div>
        )}
      </section>

      <section className="px-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Recently added
          </h2>
          <Link to="/customer/search" search={{ q: "", view: "list" }} className="text-xs font-medium text-primary">
            See all
          </Link>
        </div>
        {recent.isLoading ? (
          <SkeletonList />
        ) : recent.data && recent.data.length > 0 ? (
          <div className="flex flex-col gap-3">
            {recent.data.map((r) => (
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
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Search className="h-8 w-8" />}
            title="No parts yet"
            description="Check back soon or search for something specific."
          />
        )}
      </section>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="-mx-4 flex gap-3 overflow-x-hidden px-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-24 w-36 shrink-0 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}
