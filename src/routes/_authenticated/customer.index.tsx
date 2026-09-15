import { createFileRoute, Link } from "@tanstack/react-router";
import { Bike, MapPin, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryChips } from "@/components/customer/CategoryChips";
import { ShopCard } from "@/components/customer/ShopCard";
import { PartListCard } from "@/components/customer/PartListCard";
import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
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

  const discoveryLabel = shops.isLoading
    ? "Checking nearby inventory"
    : shops.data && shops.data.length > 0
      ? `${shops.data.length} shop${shops.data.length === 1 ? "" : "s"} showing available parts`
      : "No nearby shop inventory found yet";

  return (
    <div className="flex flex-col pb-7">
      <header className="relative overflow-hidden bg-primary px-4 pb-12 pt-5 text-primary-foreground">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:radial-gradient(circle_at_center,currentColor_1px,transparent_1px)] [background-size:18px_18px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 top-10 h-44 w-44 rounded-full border border-white/10"
        />

        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/10">
                <Bike className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="text-[15px] font-extrabold leading-none tracking-tight">PartsPH</p>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-primary-foreground/60">
                  Rider parts finder
                </p>
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-2">
              <div className="flex min-w-0 max-w-[120px] items-center gap-1.5 text-[11px] font-semibold text-primary-foreground/80 sm:max-w-[180px]">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {loc.hasLocation
                    ? "Near you"
                    : loc.status === "prompting"
                      ? "Detecting..."
                      : "Location not set"}
                </span>
              </div>
              <CustomerNotificationButton tone="inverse" />
            </div>
          </div>

          <div className="mt-7 border-l-2 border-primary-foreground/30 pl-3">
            <h1 className="max-w-[330px] text-[27px] font-extrabold leading-[1.08] tracking-[-0.025em]">
              What part are you looking for?
            </h1>
            <p className="mt-2 max-w-[340px] text-[13px] leading-relaxed text-primary-foreground/70">
              Search available motorcycle parts from nearby local shops.
            </p>
          </div>

          <div className="mt-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-primary-foreground/60">
            <span className="h-px w-5 bg-primary-foreground/25" />
            <span>{discoveryLabel}</span>
          </div>
        </div>
      </header>

      <div className="relative z-10 -mt-6 px-4">
        <Link
          to="/customer/search"
          search={{ q: "", view: "list", radius: 25, sort: "nearest" }}
          aria-label="Search motorcycle parts"
          className="flex min-h-[52px] items-center gap-3 rounded-xl border border-border bg-card px-3.5 text-muted-foreground shadow-[var(--shadow-raised)] transition-[border-color,box-shadow] hover:border-primary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <span aria-hidden className="h-6 w-px shrink-0 bg-border" />
          <span className="min-w-0 truncate text-[14px] font-medium">Search parts, brands, or models...</span>
        </Link>
      </div>

      {!loc.hasLocation && loc.status !== "prompting" && (
        <section className="mt-5 px-4">
          <div className="border-l-2 border-primary bg-primary-soft/55 px-3 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[13px] font-bold">Sort parts by real distance</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  Your location is used for nearby sorting and is not stored.
                </p>
              </div>
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            </div>
            <Button className="mt-3 h-9 rounded-lg px-4" onClick={loc.request}>
              Enable location
            </Button>
          </div>
        </section>
      )}

      <section className="mt-7 px-4">
        <div className="mb-3">
          <h2 className="section-title">Browse by part type</h2>
          <p className="mt-1 text-[12px] text-muted-foreground">Start with the category you need.</p>
        </div>
        <CategoryChips />
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-end justify-between gap-3 px-4">
          <div className="min-w-0">
            <h2 className="section-title">Available nearby</h2>
            <p className="mt-1 text-[12px] text-muted-foreground">Shops with parts currently listed in stock.</p>
          </div>
          <Link
            to="/customer/search"
            search={{ q: "", view: "map", radius: 25, sort: "nearest" }}
            aria-label="Open map view"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 px-1 text-[12px] font-bold text-primary"
          >
            <MapPin className="h-3.5 w-3.5" />
            Map
          </Link>
        </div>

        {shops.isLoading ? (
          <SkeletonRow />
        ) : shops.data && shops.data.length > 0 ? (
          <>
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-1">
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
            <div className="mt-2 px-4">
              <button
                type="button"
                onClick={refreshDiscovery}
                disabled={refreshing}
                aria-label="Refresh discovery results"
                className="inline-flex min-h-10 items-center gap-2 px-1 text-[12px] font-bold text-primary transition-opacity disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                Refresh listings
              </button>
            </div>
          </>
        ) : (
          <div className="px-4">
            <div className="border-y border-border py-4">
              <p className="text-[13px] font-bold">No nearby shop inventory yet</p>
              <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                Refresh discovery or search with a wider radius.
              </p>
              <button
                type="button"
                onClick={refreshDiscovery}
                disabled={refreshing}
                className="mt-2 inline-flex min-h-10 items-center gap-2 text-[12px] font-bold text-primary disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="mt-8 px-4">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="section-title">Recently listed</h2>
            <p className="mt-1 text-[12px] text-muted-foreground">Fresh parts added by local shops.</p>
          </div>
          <Link
            to="/customer/search"
            search={{ q: "", view: "list", radius: 25, sort: "nearest" }}
            className="min-h-10 shrink-0 px-1 py-2 text-[12px] font-bold text-primary"
          >
            See all
          </Link>
        </div>
        {recent.isLoading ? (
          <SkeletonList />
        ) : recent.data && recent.data.length > 0 ? (
          <div className="flex flex-col divide-y divide-border border-y border-border">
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
    <div className="flex gap-3 overflow-x-hidden px-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-32 w-40 shrink-0 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="border-y border-border">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-[116px] animate-pulse border-b border-border bg-muted/60 last:border-b-0" />
      ))}
    </div>
  );
}
