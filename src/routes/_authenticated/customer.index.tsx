import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, RefreshCw, Search } from "lucide-react";

import { CategoryChips } from "@/components/customer/CategoryChips";
import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { PartResultCard } from "@/components/customer/PartResultCard";
import { ShopCard } from "@/components/customer/ShopCard";
import { EmptyState } from "@/components/EmptyState";
import { Notice } from "@/components/Notice";
import { CategoryIcon } from "@/components/system/CategoryIcon";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useScrolled } from "@/hooks/useScrolled";
import { useUserLocation } from "@/hooks/useUserLocation";
import { useNearbyShops, useRecentParts } from "@/hooks/useSearchParts";
import { cn } from "@/lib/utils";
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

  // One responsive tree: the other layout is never mounted, so its images are never signed
  // and its queries never subscribed twice.
  const isDesktop = useIsDesktop();

  const Layout = isDesktop ? DesktopHome : MobileHome;

  return (
    <Layout
      loc={loc}
      shops={shops}
      recent={recent}
      refreshing={refreshing}
      discoveryLabel={discoveryLabel}
      refreshDiscovery={refreshDiscovery}
    />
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
  const scrolled = useScrolled();

  const locationLabel = loc.hasLocation
    ? "Near you"
    : loc.status === "prompting"
      ? "Detecting..."
      : "Location not set";

  return (
    <div className="flex flex-col pb-6">
      <header
        className={cn(
          "pt-safe sticky top-0 z-30 bg-background transition-shadow duration-(--duration-base)",
          scrolled && "shadow-topbar",
        )}
      >
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <CategoryIcon category="scooter" className="h-7 w-7 text-primary" />

            <p className="text-[17px] font-title tracking-tight">PartsPH</p>
          </div>

          <div className="flex min-w-0 items-center gap-3">
            <p className="flex min-w-0 items-center gap-1 text-meta text-muted-foreground">
              <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" />

              <span className="truncate">{locationLabel}</span>
            </p>

            <CustomerNotificationButton />
          </div>
        </div>
      </header>

      <div className="px-4 pt-2">
        <h1 className="text-title">What part are you looking for?</h1>

        <div className="mt-4">
          <SearchLink />
        </div>

        <p className="mt-3 text-meta text-muted-foreground">{discoveryLabel}</p>
      </div>

      {!loc.hasLocation && loc.status !== "prompting" && (
        <section className="mt-5 px-4">
          <LocationPrompt onEnable={loc.request} />
        </section>
      )}

      <section className="mt-6 px-4">
        <div className="mb-2">
          <h2 className="section-title">Browse by part type</h2>
        </div>

        <CategoryChips />
      </section>

      <section className="mt-7">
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
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-touch px-2 text-[14px] font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MapPin aria-hidden className="h-4 w-4" />
              Map
            </Link>
          }
        />

        {shops.isLoading ? (
          <SkeletonRow />
        ) : shops.data && shops.data.length > 0 ? (
          <>
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 py-1">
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

            <div className="mt-1 px-4">
              <RefreshButton refreshing={refreshing} onRefresh={refreshDiscovery} />
            </div>
          </>
        ) : (
          <div className="px-4">
            <NoNearby refreshing={refreshing} onRefresh={refreshDiscovery} />
          </div>
        )}
      </section>

      <section className="mt-7 px-4">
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
              className="inline-flex min-h-11 shrink-0 items-center rounded-touch px-2 text-[14px] font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              See all
            </Link>
          }
        />

        {recent.isLoading ? (
          <SkeletonList />
        ) : recent.data && recent.data.length > 0 ? (
          <div className="flex flex-col gap-3">
            {recent.data.map((part) => (
              <PartResultCard
                key={part.part_id}
                partId={part.part_id}
                name={part.part_name}
                brand={part.part_brand}
                category={part.part_category}
                condition={part.part_condition}
                price={part.part_price}
                photoPath={part.part_photo_urls[0]}
                compatibleModels={part.part_compatible_models}
                quantity={part.part_quantity}
                shopName={part.shop_name}
                distanceKm={part.distance_km}
                isFeatured={part.is_featured}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Search />}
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
    <div className="pb-12">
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
                  <Skeleton key={index} className="h-[300px] rounded-card" />
                ))}
              </div>
            ) : recent.data && recent.data.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
                {recent.data.map((part) => (
                  <PartResultCard
                    key={part.part_id}
                    layout="grid"
                    partId={part.part_id}
                    name={part.part_name}
                    brand={part.part_brand}
                    category={part.part_category}
                    condition={part.part_condition}
                    price={part.part_price}
                    photoPath={part.part_photo_urls[0]}
                    compatibleModels={part.part_compatible_models}
                    quantity={part.part_quantity}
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
                  <Skeleton key={index} className="h-[76px] rounded-card" />
                ))}
              </div>
            ) : shops.data && shops.data.length > 0 ? (
              <>
                <GroupedList>
                  {shops.data.map((shop) => (
                    <GroupedListItem key={shop.shop_id} inset={60}>
                      <ShopCard
                        variant="row"
                        shopId={shop.shop_id}
                        name={shop.shop_name}
                        logoUrl={shop.shop_logo_url}
                        distanceKm={shop.distance_km}
                        partCount={shop.part_count}
                        isVerified={shop.shop_is_verified}
                      />
                    </GroupedListItem>
                  ))}
                </GroupedList>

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
      className="flex h-12 items-center gap-3 rounded-field border border-input bg-card px-3.5 text-foreground-tertiary transition-[border-color,box-shadow] duration-(--duration-quick) hover:border-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/15"
    >
      <Search aria-hidden className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />

      <span className="min-w-0 truncate text-field">Search parts, brands, or models...</span>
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
    <Notice
      tone="info"
      title="Sort parts by real distance"
      description="Your location is used for nearby sorting and is not stored."
      action={<Button onClick={onEnable}>Enable location</Button>}
    />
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
    <div className={`mb-3 flex items-start justify-between gap-4 ${padded ? "px-4" : ""}`}>
      <div className="min-w-0">
        <h2 className={desktop ? "text-xl font-title tracking-tight" : "section-title"}>{title}</h2>

        <p className={`mt-1 text-muted-foreground ${desktop ? "text-[13px]" : "text-meta"}`}>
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
      className="inline-flex min-h-11 items-center gap-2 rounded-touch px-1 text-[14px] font-semibold text-primary transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
    >
      <RefreshCw aria-hidden className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
      Refresh listings
    </button>
  );
}

function NoNearby({ refreshing, onRefresh }: { refreshing: boolean; onRefresh: () => void }) {
  return (
    <div className="rounded-card bg-card p-5 shadow-rest">
      <p className="text-name">No nearby shop inventory yet</p>

      <p className="mt-1 text-meta leading-relaxed text-muted-foreground">
        Refresh discovery or search with a wider radius.
      </p>

      <RefreshButton refreshing={refreshing} onRefresh={onRefresh} />
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="flex gap-3 overflow-x-hidden px-4 py-1" aria-hidden>
      {Array.from({
        length: 3,
      }).map((_, index) => (
        <Skeleton key={index} className="h-36 w-40 shrink-0 rounded-card" />
      ))}
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      {Array.from({
        length: 4,
      }).map((_, index) => (
        <Skeleton key={index} className="h-[116px] rounded-card" />
      ))}
    </div>
  );
}
