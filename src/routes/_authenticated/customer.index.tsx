import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bike, MapPin, RefreshCw, Search } from "lucide-react";

import { CategoryChips } from "@/components/customer/CategoryChips";
import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { PartListCard } from "@/components/customer/PartListCard";
import { PartProductCard } from "@/components/customer/PartProductCard";
import { ShopCard } from "@/components/customer/ShopCard";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { useUserLocation } from "@/hooks/useUserLocation";
import { useNearbyShops, useRecentParts } from "@/hooks/useSearchParts";
import { CATEGORIES } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/customer/")({
  head: () => ({
    meta: [
      {
        title: "Find Parts — PartsPH",
      },
      {
        name: "description",
        content: "Search motorcycle parts and shops near you.",
      },
      {
        property: "og:title",
        content: "PartsPH — Find Parts",
      },
      {
        property: "og:description",
        content: "Search motorcycle parts and shops near you.",
      },
      {
        name: "robots",
        content: "noindex",
      },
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
    <>
      <MobileHome
        loc={loc}
        shops={shops}
        recent={recent}
        refreshing={refreshing}
        discoveryLabel={discoveryLabel}
        refreshDiscovery={refreshDiscovery}
      />

      <DesktopHome
        loc={loc}
        shops={shops}
        recent={recent}
        refreshing={refreshing}
        discoveryLabel={discoveryLabel}
        refreshDiscovery={refreshDiscovery}
      />
    </>
  );
}

function MobileHome({
  loc,
  shops,
  recent,
  refreshing,
  discoveryLabel,
  refreshDiscovery,
}: {
  loc: ReturnType<typeof useUserLocation>;
  shops: ReturnType<typeof useNearbyShops>;
  recent: ReturnType<typeof useRecentParts>;
  refreshing: boolean;
  discoveryLabel: string;
  refreshDiscovery: () => void;
}) {
  return (
    <div className="flex flex-col pb-7 lg:hidden">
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
        <SearchLink />
      </div>

      {!loc.hasLocation && loc.status !== "prompting" && (
        <section className="mt-5 px-4">
          <LocationPrompt onEnable={loc.request} />
        </section>
      )}

      <section className="mt-7 px-4">
        <div className="mb-3">
          <h2 className="section-title">Browse by part type</h2>

          <p className="mt-1 text-[12px] text-muted-foreground">
            Start with the category you need.
          </p>
        </div>

        <CategoryChips />
      </section>

      <section className="mt-8">
        <SectionHeading
          title="Available nearby"
          description="Shops with parts currently listed in stock."
          action={
            <Link
              to="/customer/search"
              search={{
                q: "",
                view: "map",
                radius: 25,
                sort: "nearest",
              }}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 px-1 text-[12px] font-bold text-primary"
            >
              <MapPin className="h-3.5 w-3.5" />
              Map
            </Link>
          }
        />

        {shops.isLoading ? (
          <SkeletonRow />
        ) : shops.data && shops.data.length > 0 ? (
          <>
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-1">
              {shops.data.map((shop) => (
                <ShopCard
                  key={shop.shop_id}
                  shopId={shop.shop_id}
                  name={shop.shop_name}
                  logoUrl={shop.shop_logo_url}
                  distanceKm={shop.distance_km}
                  partCount={shop.part_count}
                  isVerified={shop.shop_is_verified}
                />
              ))}
            </div>

            <div className="mt-2 px-4">
              <RefreshButton refreshing={refreshing} onRefresh={refreshDiscovery} />
            </div>
          </>
        ) : (
          <div className="px-4">
            <NoNearby refreshing={refreshing} onRefresh={refreshDiscovery} />
          </div>
        )}
      </section>

      <section className="mt-8 px-4">
        <SectionHeading
          title="Recently listed"
          description="Fresh parts added by local shops."
          padded={false}
          action={
            <Link
              to="/customer/search"
              search={{
                q: "",
                view: "list",
                radius: 25,
                sort: "nearest",
              }}
              className="min-h-10 shrink-0 px-1 py-2 text-[12px] font-bold text-primary"
            >
              See all
            </Link>
          }
        />

        {recent.isLoading ? (
          <SkeletonList />
        ) : recent.data && recent.data.length > 0 ? (
          <div className="flex flex-col divide-y divide-border border-y border-border">
            {recent.data.map((part) => (
              <PartListCard
                key={part.part_id}
                partId={part.part_id}
                name={part.part_name}
                brand={part.part_brand}
                category={part.part_category}
                price={part.part_price}
                photoPath={part.part_photo_urls[0]}
                shopName={part.shop_name}
                distanceKm={part.distance_km}
                condition={part.part_condition}
                isFeatured={part.is_featured}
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

function DesktopHome({
  loc,
  shops,
  recent,
  refreshing,
  discoveryLabel,
  refreshDiscovery,
}: {
  loc: ReturnType<typeof useUserLocation>;
  shops: ReturnType<typeof useNearbyShops>;
  recent: ReturnType<typeof useRecentParts>;
  refreshing: boolean;
  discoveryLabel: string;
  refreshDiscovery: () => void;
}) {
  const locationLabel = loc.hasLocation
    ? "Location on — results sorted by distance"
    : loc.status === "prompting"
      ? "Detecting your location..."
      : "Location off — distances unavailable";

  return (
    <div className="hidden pb-12 lg:block">
      <section className="relative overflow-hidden bg-primary px-8 py-9 text-primary-foreground xl:px-10 xl:py-11">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:radial-gradient(circle_at_center,currentColor_1px,transparent_1px)] [background-size:18px_18px]"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-24 h-96 w-96 rounded-full border border-white/10"
        />

        <div className="relative grid grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] items-center gap-12 xl:gap-16">
          <div>
            <h1 className="max-w-[560px] text-[36px] font-extrabold leading-[1.06] tracking-[-0.03em] xl:text-[42px]">
              Find motorcycle parts near you.
            </h1>

            <p className="mt-4 max-w-[520px] text-[15px] leading-relaxed text-primary-foreground/75">
              Search live inventory from nearby local shops — filter by part type, condition, and
              distance. Use the search bar above to start.
            </p>

            <div className="mt-6 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-primary-foreground/75">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {locationLabel}
            </div>

            <div className="mt-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary-foreground/55">
              <span className="h-px w-5 bg-primary-foreground/25" />
              {discoveryLabel}
            </div>

            {!loc.hasLocation && loc.status !== "prompting" && (
              <Button variant="secondary" className="mt-5 h-10" onClick={loc.request}>
                <MapPin className="h-4 w-4" />
                Enable location
              </Button>
            )}
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary-foreground/60">
              Nearby discovery
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <HeroMetric value={shops.data?.length ?? 0} label="Nearby shops" />

              <HeroMetric value={recent.data?.length ?? 0} label="Recent listings" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button asChild variant="secondary" className="h-10">
                <Link
                  to="/customer/search"
                  search={{
                    q: "",
                    view: "list",
                    radius: 25,
                    sort: "nearest",
                  }}
                >
                  <Search className="h-4 w-4" />
                  Browse all parts
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-10 border-white/25 bg-transparent text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
              >
                <Link
                  to="/customer/search"
                  search={{
                    q: "",
                    view: "map",
                    radius: 25,
                    sort: "nearest",
                  }}
                >
                  <MapPin className="h-4 w-4" />
                  Open map
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="px-6 py-8 xl:px-8">
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">Browse by part type</h2>

              <p className="mt-1 text-[13px] text-muted-foreground">
                Jump straight into the category you need.
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2 xl:grid-cols-5 2xl:grid-cols-9">
            {CATEGORIES.map((category) => (
              <Link
                key={category.value}
                to="/customer/search"
                search={{
                  q: "",
                  category: category.value,
                  view: "list",
                  radius: 25,
                  sort: "nearest",
                }}
                className="rounded-xl border border-border bg-card px-4 py-3 text-center text-[13px] font-semibold transition-colors hover:border-primary/30 hover:bg-primary-soft hover:text-primary"
              >
                {category.label}
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-10 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
          <section className="min-w-0">
            <SectionHeading
              title="Recently listed"
              description="Fresh parts added by local shops."
              padded={false}
              desktop
              action={
                <Button asChild variant="ghost" size="sm">
                  <Link
                    to="/customer/search"
                    search={{
                      q: "",
                      view: "list",
                      radius: 25,
                      sort: "newest",
                    }}
                  >
                    See all
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              }
            />

            {recent.isLoading ? (
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
                {Array.from({
                  length: 6,
                }).map((_, index) => (
                  <div key={index} className="h-[300px] animate-pulse rounded-2xl bg-muted" />
                ))}
              </div>
            ) : recent.data && recent.data.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
                {recent.data.map((part) => (
                  <PartProductCard
                    key={part.part_id}
                    partId={part.part_id}
                    name={part.part_name}
                    brand={part.part_brand}
                    category={part.part_category}
                    condition={part.part_condition}
                    price={part.part_price}
                    photoPath={part.part_photo_urls[0]}
                    shopName={part.shop_name}
                    distanceKm={part.distance_km}
                    isFeatured={part.is_featured}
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

          <aside className="min-w-0">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight">Available nearby</h2>

                <p className="mt-1 text-[13px] text-muted-foreground">
                  Shops with parts currently in stock.
                </p>
              </div>

              <RefreshButton refreshing={refreshing} onRefresh={refreshDiscovery} />
            </div>

            {shops.isLoading ? (
              <div className="space-y-2">
                {Array.from({
                  length: 5,
                }).map((_, index) => (
                  <div key={index} className="h-[76px] animate-pulse rounded-2xl bg-muted" />
                ))}
              </div>
            ) : shops.data && shops.data.length > 0 ? (
              <>
                <div className="overflow-hidden rounded-2xl border border-border bg-card px-3 shadow-[var(--shadow-card)] [&>a]:border-b [&>a]:border-border [&>a:last-child]:border-b-0">
                  {shops.data.map((shop) => (
                    <ShopCard
                      key={shop.shop_id}
                      variant="row"
                      shopId={shop.shop_id}
                      name={shop.shop_name}
                      logoUrl={shop.shop_logo_url}
                      distanceKm={shop.distance_km}
                      partCount={shop.part_count}
                      isVerified={shop.shop_is_verified}
                    />
                  ))}
                </div>

                <Button asChild variant="outline" className="mt-3 w-full rounded-lg">
                  <Link
                    to="/customer/search"
                    search={{
                      q: "",
                      view: "map",
                      radius: 25,
                      sort: "nearest",
                    }}
                  >
                    <MapPin className="h-4 w-4" />
                    Open map
                  </Link>
                </Button>
              </>
            ) : (
              <NoNearby refreshing={refreshing} onRefresh={refreshDiscovery} />
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

function SearchLink() {
  return (
    <Link
      to="/customer/search"
      search={{
        q: "",
        view: "list",
        radius: 25,
        sort: "nearest",
      }}
      aria-label="Search motorcycle parts"
      className="flex min-h-[52px] items-center gap-3 rounded-xl border border-border bg-card px-3.5 text-muted-foreground shadow-[var(--shadow-raised)] transition-[border-color,box-shadow] hover:border-primary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Search className="h-4 w-4 shrink-0 text-primary" />

      <span aria-hidden className="h-6 w-px shrink-0 bg-border" />

      <span className="min-w-0 truncate text-[14px] font-medium">
        Search parts, brands, or models...
      </span>
    </Link>
  );
}

function HeroMetric({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/10 px-3 py-3">
      <p className="text-lg font-extrabold">{value}</p>

      <p className="mt-0.5 text-[10px] font-medium text-primary-foreground/65">{label}</p>
    </div>
  );
}

function LocationPrompt({ onEnable }: { onEnable: () => void }) {
  return (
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

      <Button className="mt-3 h-9 rounded-lg px-4" onClick={onEnable}>
        Enable location
      </Button>
    </div>
  );
}

function SectionHeading({
  title,
  description,
  action,
  padded = true,
  desktop = false,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  padded?: boolean;
  desktop?: boolean;
}) {
  return (
    <div className={`mb-4 flex items-end justify-between gap-4 ${padded ? "px-4" : ""}`}>
      <div>
        <h2 className={desktop ? "text-xl font-extrabold tracking-tight" : "section-title"}>
          {title}
        </h2>

        <p className={`mt-1 text-muted-foreground ${desktop ? "text-[13px]" : "text-[12px]"}`}>
          {description}
        </p>
      </div>

      {action}
    </div>
  );
}

function RefreshButton({ refreshing, onRefresh }: { refreshing: boolean; onRefresh: () => void }) {
  return (
    <button
      type="button"
      onClick={onRefresh}
      disabled={refreshing}
      className="inline-flex min-h-10 items-center gap-2 text-[12px] font-bold text-primary transition-opacity disabled:opacity-60"
    >
      <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
      Refresh listings
    </button>
  );
}

function NoNearby({ refreshing, onRefresh }: { refreshing: boolean; onRefresh: () => void }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-[14px] font-bold">No nearby shop inventory yet</p>

      <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
        Refresh discovery or search with a wider radius.
      </p>

      <RefreshButton refreshing={refreshing} onRefresh={onRefresh} />
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="flex gap-3 overflow-x-hidden px-4">
      {Array.from({
        length: 3,
      }).map((_, index) => (
        <div key={index} className="h-32 w-40 shrink-0 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="border-y border-border">
      {Array.from({
        length: 4,
      }).map((_, index) => (
        <div
          key={index}
          className="h-[116px] animate-pulse border-b border-border bg-muted/60 last:border-b-0"
        />
      ))}
    </div>
  );
}
