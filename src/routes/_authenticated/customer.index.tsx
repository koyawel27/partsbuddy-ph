import { createFileRoute, Link } from "@tanstack/react-router";
import { useLayoutEffect, useState } from "react";
import { ArrowRight, MapPin, RefreshCw, Search } from "lucide-react";

import { CategoryChips } from "@/components/customer/CategoryChips";
import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { PartResultCard } from "@/components/customer/PartResultCard";
import { ShopCard } from "@/components/customer/ShopCard";
import { EmptyState } from "@/components/EmptyState";
import { Notice } from "@/components/Notice";
import { PartroveLogo } from "@/components/brand/Partrove";
import { CategoryIcon, type PartCategory } from "@/components/system/CategoryIcon";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import { KeyHint } from "@/components/system/KeyHint";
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
        title: "Find Parts — Partrove",
      },
      {
        name: "description",
        content: "Search motorcycle and car parts and shops near you.",
      },
      {
        property: "og:title",
        content: "Partrove — Find Parts",
      },
      {
        property: "og:description",
        content: "Search motorcycle and car parts and shops near you.",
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

  // This tree is mounted only below the desktop breakpoint. Match browser chrome to the
  // Discover band, then restore the shared white theme when leaving or resizing to desktop.
  useLayoutEffect(() => {
    const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!theme) return;
    const previous = theme.content;
    theme.content = "#1E1F22";
    return () => {
      theme.content = previous;
    };
  }, []);

  const locationLabel = loc.hasLocation
    ? "Near you"
    : loc.status === "prompting"
      ? "Detecting..."
      : "Location not set";

  return (
    <div className="flex flex-col pb-6">
      <header
        className={cn(
          "pt-safe sticky top-0 z-30 bg-primary text-primary-foreground transition-shadow duration-(--duration-base)",
          scrolled && "shadow-topbar",
        )}
      >
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center">
            <PartroveLogo layout="compact" tone="dark" title="Partrove" className="h-7 w-auto" />
          </div>

          <div className="flex min-w-0 items-center gap-3">
            <p className="flex min-w-0 items-center gap-1 text-meta text-primary-foreground/80">
              <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" />

              <span className="truncate">{locationLabel}</span>
            </p>

            <CustomerNotificationButton tone="onDark" className="-mr-2" />
          </div>
        </div>
      </header>

      {/* The search band continues the Primary Black header; the canvas sheet overlaps below. */}
      <div className="relative isolate overflow-hidden bg-primary px-4 pb-10 pt-2 text-primary-foreground">
        <h1 className="text-title">What part are you looking for?</h1>

        <div className="mt-4">
          <SearchLink />
        </div>

        <p className="mt-3 text-meta text-primary-foreground/80">{discoveryLabel}</p>
      </div>

      <div className="relative -mt-5 rounded-t-sheet bg-background pt-1">
        <LocationStatus loc={loc} className="mt-5 px-4" />

        <section className="mt-6 px-4">
          <div className="mb-2">
            <h2 className="section-title">Browse by part type</h2>
          </div>

          <CategoryChips wrapFromTablet />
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
              {/* Phones: a scrolling row of tiles. Tablets: the compact rows in a two-column grid,
                  so a few shops fill the width instead of sitting left-aligned in a wide row. */}
              <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 py-1 md:hidden">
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

              <div className="hidden gap-3 px-4 py-1 md:grid md:grid-cols-2">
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
                    className="rounded-card bg-card p-3 shadow-rest"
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
            <div className="grid gap-3 md:grid-cols-2">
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
              illustration
              icon={<Search />}
              title="No parts yet"
              description="Check back soon or search for something specific."
            />
          )}
        </section>
      </div>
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
    ? "Near you"
    : loc.status === "prompting"
      ? "Detecting..."
      : "Location not set";

  return (
    <div className="rider-desktop-container pb-12 pt-8">
      <header className="flex items-end justify-between gap-6">
        <div className="min-w-0">
          <h1 className="text-title">What part are you looking for?</h1>

          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-meta text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" />
              {locationLabel}
            </span>

            <span>{discoveryLabel}</span>

            <KeyHint keys={["/"]} label="to search" />
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button asChild variant="surface">
            <Link
              to="/customer/search"
              search={{
                q: "",
                view: "list",
                radius: 25,
                sort: "nearest",
              }}
            >
              <Search />
              Browse all parts
            </Link>
          </Button>

          <Button asChild variant="surface">
            <Link
              to="/customer/search"
              search={{
                q: "",
                view: "map",
                radius: 25,
                sort: "nearest",
              }}
            >
              <MapPin />
              Open map
            </Link>
          </Button>
        </div>
      </header>

      <LocationStatus loc={loc} className="mt-6" />

      <section className="mt-8">
        <h2 className="section-title">Browse by part type</h2>

        {/* 1024–1279px: the wrapped chips the tablet uses; nine tiles in a 5 + 4 grid were taller
            than the parts below them. From 1280px the nine tiles fit one row. */}
        <div className="mt-3 xl:hidden">
          <CategoryChips wrapFromTablet />
        </div>

        <div className="mt-3 hidden grid-cols-9 gap-3 xl:grid">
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
              className="flex flex-col items-center gap-2 rounded-card bg-card px-2 py-4 text-center text-[14px] font-semibold shadow-rest transition-[background-color,box-shadow] duration-(--duration-base) ease-standard hover:bg-hover hover:shadow-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <CategoryIcon
                category={category.value as PartCategory}
                className="h-6 w-6 text-primary"
              />

              {category.label}
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-10 grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_21.25rem] xl:gap-10">
        <section className="min-w-0">
          <SectionHeading
            title="Recently listed"
            description="Fresh parts added by local shops."
            padded={false}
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
                  <ArrowRight />
                </Link>
              </Button>
            }
          />

          {recent.isLoading ? (
            <div className="grid grid-cols-3 gap-4" aria-hidden>
              {Array.from({
                length: 6,
              }).map((_, index) => (
                <Skeleton key={index} className="h-[300px] rounded-card" />
              ))}
            </div>
          ) : recent.data && recent.data.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              {/* Three columns at every desktop width: below 1280px the shops rail stacks under
                  this list, so two columns made each card (and an empty photo frame) about 470px
                  wide. */}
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
              illustration
              icon={<Search />}
              title="No parts yet"
              description="Check back soon or search for something specific."
            />
          )}
        </section>

        <aside className="min-w-0">
          <SectionHeading
            title="Available nearby"
            description="Shops with parts currently listed in stock."
            padded={false}
          />

          {shops.isLoading ? (
            <div className="space-y-2" aria-hidden>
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

              <div className="mt-1">
                <RefreshButton refreshing={refreshing} onRefresh={refreshDiscovery} />
              </div>
            </>
          ) : (
            <NoNearby refreshing={refreshing} onRefresh={refreshDiscovery} />
          )}
        </aside>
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
      aria-label="Search parts"
      className="flex h-12 items-center gap-3 rounded-field border border-input bg-card px-3.5 text-foreground-tertiary transition-[border-color,box-shadow] duration-(--duration-quick) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
    >
      <Search aria-hidden className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />

      <span className="min-w-0 truncate text-field">Search parts, brands, or models...</span>
    </Link>
  );
}

const LOCATION_NOTICE_DISMISSED = "partsph:location-notice-dismissed";

function readDismissed() {
  try {
    return sessionStorage.getItem(LOCATION_NOTICE_DISMISSED) === "1";
  } catch {
    return false;
  }
}

/**
 * Location on Discover, in as little space as each state allows. Browsing never depends on it:
 * without location every listed shop still shows, only without distances.
 *
 * - Not set (never asked, turned off, or the device could not find a position): one compact row
 *   with "Use my location".
 * - Blocked by the browser: what happened and how to allow it in site settings. "Try again" does
 *   not re-request a permission the browser will refuse; it says it is still blocked. Allowing it in
 *   site settings takes effect without a reload (`useUserLocation` follows the permission).
 *   "Not now" hides the notice for the rest of the session.
 */
function LocationStatus({
  loc,
  className,
}: {
  loc: ReturnType<typeof useUserLocation>;
  className?: string;
}) {
  const [dismissed, setDismissed] = useState(readDismissed);

  if (loc.hasLocation || loc.status === "prompting") {
    return null;
  }

  if (loc.blocked) {
    if (dismissed) return null;

    return (
      <section className={className} aria-label="Location">
        <Notice
          tone="info"
          title="Location is blocked for this site"
          description={
            <>
              You can still browse every listed shop, without distances. To sort by distance, allow
              location for this site in your browser&rsquo;s settings. Partrove picks it up as soon
              as it&rsquo;s allowed.
              <span aria-live="polite" className="mt-1.5 block font-semibold text-foreground">
                {loc.stillBlocked
                  ? "Still blocked. Change it in your browser’s site settings first."
                  : ""}
              </span>
            </>
          }
          action={
            <div className="flex flex-wrap gap-2">
              {/* White, not the soft secondary fill: the info notice is the same soft neutral. */}
              <Button
                variant="secondary"
                onClick={loc.request}
                className="bg-card shadow-rest hover:bg-hover"
              >
                Try again
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setDismissed(true);
                  try {
                    sessionStorage.setItem(LOCATION_NOTICE_DISMISSED, "1");
                  } catch {
                    // Hidden for this page view only.
                  }
                }}
              >
                Not now
              </Button>
            </div>
          }
        />
      </section>
    );
  }

  const failed = loc.status === "unavailable";

  return (
    <section className={className} aria-label="Location">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-card bg-card px-3.5 py-2.5 shadow-rest">
        <MapPin aria-hidden className="h-[18px] w-[18px] shrink-0 text-foreground" />

        <p className="min-w-0 flex-1 text-[14px] leading-snug text-foreground">
          {failed ? "Couldn’t find your location" : "See the distance to each shop"}
          <span className="block text-meta text-muted-foreground">
            {failed ? "Check that location is on, then try again." : "Your location isn’t stored."}
          </span>
        </p>

        <Button onClick={loc.request} className="shrink-0">
          {failed ? "Try again" : "Use my location"}
        </Button>
      </div>
    </section>
  );
}

function SectionHeading({
  title,
  description,
  action,
  padded = true,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  padded?: boolean;
}) {
  return (
    <div className={`mb-3 flex items-start justify-between gap-4 ${padded ? "px-4" : ""}`}>
      <div className="min-w-0">
        <h2 className="section-title">{title}</h2>

        <p className="mt-1 text-meta text-muted-foreground">{description}</p>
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
    <div className="grid gap-3 md:grid-cols-2" aria-hidden>
      {Array.from({
        length: 4,
      }).map((_, index) => (
        <Skeleton key={index} className="h-[116px] rounded-card" />
      ))}
    </div>
  );
}
