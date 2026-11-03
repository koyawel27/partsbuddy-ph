import {
  createFileRoute,
  Link,
  useCanGoBack,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  MapPin,
  PackageOpen,
  Phone,
  SearchX,
  Store,
} from "lucide-react";
import { z } from "zod";

import { EmptyState } from "@/components/EmptyState";
import { ContactActions, ContactBar } from "@/components/customer/ContactActions";
import { DistanceBadge } from "@/components/customer/DistanceBadge";
import { FavoriteButton } from "@/components/customer/FavoriteButton";
import { PartResultCard } from "@/components/customer/PartResultCard";
import { SearchBar } from "@/components/customer/SearchBar";
import { SignedImage } from "@/components/customer/SignedImage";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import { PhotoTile } from "@/components/system/PhotoTile";
import { StatusText } from "@/components/system/StatusText";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicShop, usePublicShopParts } from "@/hooks/useCustomerShop";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useTrackEvent } from "@/hooks/useTrackEvent";
import { useUserLocation } from "@/hooks/useUserLocation";
import { computeOpenStatus, type OperatingHours } from "@/lib/shop-hours";
import { SHOW_VERIFIED_BADGE } from "@/lib/trust";
import { cn } from "@/lib/utils";
import { DAY_LABELS, DAYS, type DayKey } from "@/lib/validation";

const shopSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
  category: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/_authenticated/customer/shops/$shopId")({
  validateSearch: (search: Partial<z.infer<typeof shopSearchSchema>>) =>
    shopSearchSchema.parse(search),

  head: ({ params }) => ({
    meta: [
      {
        title: "Shop — Partrove",
      },
      {
        name: "description",
        content: "Browse parts at this shop on Partrove.",
      },
      {
        property: "og:title",
        content: "Shop — Partrove",
      },
      {
        property: "og:description",
        content: "Browse parts at this shop.",
      },
      {
        name: "robots",
        content: "noindex",
      },
      {
        name: "x-shop",
        content: params.shopId,
      },
    ],
  }),

  component: ShopProfile,
});

function haversine(
  a: {
    lat: number;
    lng: number;
  },
  b: {
    lat: number;
    lng: number;
  },
) {
  const radius = 6371;

  const dLat = ((b.lat - a.lat) * Math.PI) / 180;

  const dLng = ((b.lng - a.lng) * Math.PI) / 180;

  const value =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;

  return 2 * radius * Math.asin(Math.sqrt(value));
}

function ShopProfile() {
  const { shopId } = Route.useParams();

  const shopSearch = Route.useSearch();

  const navigate = useNavigate({
    from: "/customer/shops/$shopId",
  });

  const router = useRouter();

  const canGoBack = useCanGoBack();

  const shopQuery = usePublicShop(shopId);

  const partsQuery = usePublicShopParts(shopId);

  const loc = useUserLocation();

  const inventoryQuery = shopSearch.q ?? "";

  const inventoryCategory = shopSearch.category ?? "all";

  const track = useTrackEvent();

  // One responsive tree: the layout that does not fit is never mounted.
  const isDesktop = useIsDesktop();

  const shop = shopQuery.data;

  useEffect(() => {
    if (shop?.id) {
      track({
        eventType: "shop_view",
        shopId: shop.id,
      });
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop?.id]);

  function goBack() {
    if (canGoBack) {
      router.history.back();
      return;
    }

    router.navigate({
      to: "/customer",
    });
  }

  function updateInventorySearch(patch: Partial<z.infer<typeof shopSearchSchema>>) {
    navigate({
      search: (previous: z.infer<typeof shopSearchSchema>) => ({
        ...previous,
        ...patch,
      }),
      replace: true,
      resetScroll: false,
    });
  }

  const km = useMemo(() => {
    if (!loc.location || !shop || shop.latitude == null || shop.longitude == null) {
      return null;
    }

    return (
      Math.round(
        haversine(loc.location, {
          lat: shop.latitude,
          lng: shop.longitude,
        }) * 10,
      ) / 10
    );
  }, [loc.location, shop]);

  const normalizedInventoryQuery = inventoryQuery.trim().toLowerCase();

  const allParts = partsQuery.data ?? [];

  const availableCategories = Array.from(new Set(allParts.map((part) => part.category))).sort();

  const filteredParts = allParts.filter((part) => {
    const matchesSearch =
      !normalizedInventoryQuery || part.name.toLowerCase().includes(normalizedInventoryQuery);

    const matchesCategory = inventoryCategory === "all" || part.category === inventoryCategory;

    return matchesSearch && matchesCategory;
  });

  const hasActiveFilter = normalizedInventoryQuery.length > 0 || inventoryCategory !== "all";

  const openStatus = shop ? computeOpenStatus(shop.operating_hours as OperatingHours) : null;

  if (shopQuery.isLoading) {
    return (
      <div aria-busy="true" aria-label="Loading shop" className="space-y-4 px-4 py-5">
        <Skeleton className="h-11 w-11 rounded-full" />
        <div className="flex items-center gap-4">
          <Skeleton className="h-[72px] w-[72px] rounded-card" />
          <Skeleton className="h-8 w-2/3" />
        </div>
        <Skeleton className="h-28 w-full rounded-card" />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="px-4 py-5 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1220px]">
          <button
            type="button"
            onClick={goBack}
            className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-card text-foreground shadow-rest transition-colors hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Go back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <EmptyState
            icon={<Store />}
            title="Shop not found"
            description="This shop may be temporarily unavailable, closed, or no longer listed on Partrove."
            action={
              <Button asChild className="min-h-11">
                <Link to="/customer">Explore other shops</Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  if (!isDesktop) {
    // Petrol is for the shop's identity; the content panel overlaps it with the sheet radius,
    // as on Part Detail. The controls sit on petrol, so they use translucent white fills.
    const heroControl =
      "bg-primary-foreground/15 text-primary-foreground shadow-none hover:bg-primary-foreground/25 focus-visible:ring-primary-foreground focus-visible:ring-offset-primary";

    return (
      <div className="pb-contact-bar">
        <header className="pt-safe bg-gradient-to-b from-primary to-primary-hover text-primary-foreground">
          <div className="flex items-center justify-between px-4 pt-3">
            <button
              type="button"
              onClick={goBack}
              className={`grid h-11 w-11 place-items-center rounded-full transition-[background-color,transform] duration-(--duration-quick) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 motion-safe:active:scale-95 ${heroControl}`}
              aria-label="Back"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <FavoriteButton shopId={shop.id} className={heroControl} />
          </div>

          <div className="flex items-center gap-4 px-4 pb-11 pt-4">
            <PhotoTile className="grid h-[72px] w-[72px] place-items-center rounded-card bg-card p-1.5 shadow-raised">
              {shop.logo_url ? (
                <SignedImage
                  bucket="shop-logos"
                  path={shop.logo_url}
                  alt={shop.name}
                  className="h-full w-full rounded-control object-contain"
                  fallback={<Store aria-hidden className="h-7 w-7 text-primary" />}
                />
              ) : (
                <Store aria-hidden className="h-7 w-7 text-primary" />
              )}
            </PhotoTile>

            <div className="min-w-0 flex-1">
              <ShopTitle shop={shop} mobile />

              {openStatus && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[12px] font-semibold">
                  <span
                    aria-hidden
                    className={`h-2 w-2 rounded-full ${
                      openStatus.isOpen ? "bg-success-soft" : "bg-primary-foreground/50"
                    }`}
                  />
                  {openStatus.isOpen
                    ? openStatus.closesAt
                      ? `Open until ${openStatus.closesAt}`
                      : "Open now"
                    : "Closed now"}
                </p>
              )}
            </div>
          </div>
        </header>

        <div className="relative -mt-6 rounded-t-sheet bg-background px-4 pt-5">
          {shop.description && (
            <p className="break-words text-body leading-relaxed text-muted-foreground">
              {shop.description}
            </p>
          )}

          <GroupedList className={shop.description ? "mt-5" : undefined}>
            <GroupedListItem>
              <AddressBlock shop={shop} km={km} mobile />
            </GroupedListItem>

            {shop.phone && (
              <GroupedListItem>
                <div className="flex items-center gap-3">
                  <Phone aria-hidden className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />

                  <p className="min-w-0 break-all text-[14px] font-medium tabular-nums">
                    {shop.phone}
                  </p>
                </div>
              </GroupedListItem>
            )}

            {openStatus && (
              <GroupedListItem className="py-0">
                <HoursBlock shop={shop} openStatus={openStatus} />
              </GroupedListItem>
            )}
          </GroupedList>

          <div className="mt-7">
            <MobileInventory
              inventoryQuery={inventoryQuery}
              inventoryCategory={inventoryCategory}
              availableCategories={availableCategories}
              updateInventorySearch={updateInventorySearch}
              filteredParts={filteredParts}
              hasActiveFilter={hasActiveFilter}
              isLoading={partsQuery.isLoading}
            />
          </div>
        </div>

        <ContactBar shop={shop} />
      </div>
    );
  }

  return (
    <div className="pb-12">
      {/* Primary Black identity band under the white header; the contact rail overlaps its lower
          edge. */}
      <div className="bg-primary text-primary-foreground">
        <div className="rider-desktop-container pb-16 pt-5">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex h-10 items-center gap-1.5 rounded-field bg-primary-hover pl-2.5 pr-3.5 text-[14px] font-semibold transition-colors hover:bg-primary-hover/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          >
            <ChevronLeft aria-hidden className="h-4 w-4" />
            Back
          </button>

          <div className="mt-5 flex items-start gap-5">
            <ShopLogo shop={shop} />

            <div className="min-w-0 flex-1 pt-1">
              <ShopTitle shop={shop} onDark />

              {openStatus && (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary-hover px-2.5 py-1 text-[12px] font-semibold">
                  <span
                    aria-hidden
                    className={`h-2 w-2 rounded-full ${
                      openStatus.isOpen ? "bg-success-soft" : "bg-primary-foreground/50"
                    }`}
                  />
                  {openStatus.isOpen
                    ? openStatus.closesAt
                      ? `Open until ${openStatus.closesAt}`
                      : "Open now"
                    : "Closed now"}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Inventory first, beside a sticky rail with the ways to reach the shop: contact, location
          and the week's hours. The rail overlaps the identity band, as the contact panel did; the
          parts start directly under the band so they are on the first screen. */}
      <div className="rider-desktop-container grid grid-cols-[minmax(0,1fr)_20rem] items-start gap-8 xl:grid-cols-[minmax(0,1fr)_22.5rem] xl:gap-10">
        <section className="min-w-0 pt-8" aria-labelledby="shop-inventory-title">
          <div className="flex items-end justify-between gap-6">
            <div className="min-w-0">
              <h2 id="shop-inventory-title" className="text-title">
                Available parts
              </h2>

              <p className="mt-1 text-meta text-muted-foreground">
                Parts currently listed by {shop.name}.
              </p>
            </div>

            <span className="shrink-0 text-meta font-semibold text-muted-foreground">
              {filteredParts.length} part
              {filteredParts.length === 1 ? "" : "s"}
            </span>
          </div>

          <InventoryToolbar
            inventoryQuery={inventoryQuery}
            inventoryCategory={inventoryCategory}
            availableCategories={availableCategories}
            updateInventorySearch={updateInventorySearch}
            desktop
          />

          <div className="mt-5">
            {partsQuery.isLoading ? (
              <InventorySkeleton columns="grid-cols-2 xl:grid-cols-3" />
            ) : filteredParts.length === 0 ? (
              <InventoryEmpty
                hasActiveFilter={hasActiveFilter}
                onClear={() => updateInventorySearch({ q: undefined, category: undefined })}
              />
            ) : (
              <InventoryGrid
                parts={filteredParts}
                columns="grid-cols-2 xl:grid-cols-3"
                gap="gap-4"
              />
            )}
          </div>
        </section>

        <aside aria-label="Contact and opening hours" className="sticky top-24 -mt-10 space-y-4">
          <div className="rounded-card bg-card p-5 shadow-raised">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="section-title">Contact shop</h2>

                <p className="mt-1 text-meta text-muted-foreground">
                  Reach the shop directly or get directions to visit.
                </p>
              </div>

              <FavoriteButton shopId={shop.id} className="bg-surface-muted shadow-none" />
            </div>

            <ContactActions shop={shop} layout="grid" className="mt-4" />
          </div>

          <GroupedList>
            <GroupedListItem>
              <AddressBlock shop={shop} km={km} mobile />
            </GroupedListItem>

            {shop.phone && (
              <GroupedListItem>
                <div className="flex items-center gap-3">
                  <Phone aria-hidden className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />

                  <p className="min-w-0 break-all text-[14px] font-medium tabular-nums">
                    {shop.phone}
                  </p>
                </div>
              </GroupedListItem>
            )}

            {openStatus && (
              <GroupedListItem>
                <HoursList shop={shop} />
              </GroupedListItem>
            )}
          </GroupedList>
        </aside>
      </div>
    </div>
  );
}

function ShopLogo({
  shop,
}: {
  shop: {
    name: string;
    logo_url: string | null;
  };
}) {
  return (
    <PhotoTile className="grid h-24 w-24 place-items-center rounded-card bg-card p-1.5 shadow-raised">
      {shop.logo_url ? (
        <SignedImage
          bucket="shop-logos"
          path={shop.logo_url}
          alt={shop.name}
          className="h-full w-full rounded-control object-contain"
          fallback={<Store aria-hidden className="h-7 w-7 text-primary" />}
        />
      ) : (
        <Store aria-hidden className="h-7 w-7 text-primary" />
      )}
    </PhotoTile>
  );
}

function ShopTitle({
  shop,
  mobile = false,
  onDark = false,
}: {
  shop: {
    name: string;
    description: string | null;
    is_verified: boolean;
  };
  mobile?: boolean;
  /** Desktop identity band: the title and description sit on petrol. */
  onDark?: boolean;
}) {
  return (
    <>
      <div className="flex items-center gap-2">
        <h1
          className={mobile ? "min-w-0 break-words text-title" : "min-w-0 break-words text-title"}
        >
          {shop.name}
        </h1>

        {SHOW_VERIFIED_BADGE && shop.is_verified && (
          <CheckCircle2
            className={`h-4 w-4 shrink-0 ${mobile || onDark ? "text-primary-foreground" : "text-primary"}`}
          />
        )}
      </div>

      {!mobile && shop.description && (
        <p
          className={`mt-2 max-w-[65ch] break-words text-body leading-relaxed ${
            onDark ? "text-primary-foreground/85" : "text-muted-foreground"
          }`}
        >
          {shop.description}
        </p>
      )}
    </>
  );
}

function AddressBlock({
  shop,
  km,
  mobile = false,
}: {
  shop: {
    address: string;
  };
  km: number | null;
  mobile?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <MapPin
        aria-hidden
        className={`mt-0.5 shrink-0 text-muted-foreground ${mobile ? "h-[18px] w-[18px]" : "h-4 w-4"}`}
      />

      <div className="min-w-0">
        <p className="break-words text-[14px] font-medium leading-relaxed">{shop.address}</p>

        <div className="mt-1.5">
          <DistanceBadge km={km} />
        </div>
      </div>
    </div>
  );
}

function HoursBlock({
  shop,
  openStatus,
}: {
  shop: {
    operating_hours: unknown;
  };
  openStatus: {
    isOpen: boolean;
  } | null;
}) {
  if (!openStatus) {
    return null;
  }

  return (
    <details className="group text-[14px]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span className={openStatus.isOpen ? "text-success" : "text-muted-foreground"}>
          {openStatus.isOpen ? "Open now" : "Closed now"} · View hours
        </span>

        <ChevronDown
          aria-hidden
          className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-(--duration-base) group-open:rotate-180"
        />
      </summary>

      <HoursRows shop={shop} className="max-w-[520px] pb-3" />
    </details>
  );
}

const TODAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

/** The week's opening hours. Today's row is emphasised when `highlightToday` is set. */
function HoursRows({
  shop,
  className,
  highlightToday = false,
}: {
  shop: {
    operating_hours: unknown;
  };
  className?: string;
  highlightToday?: boolean;
}) {
  const today = TODAY_KEYS[new Date().getDay()];

  return (
    <ul className={cn("space-y-1.5 text-muted-foreground", className)}>
      {DAYS.map((day) => {
        const hours = (
          shop.operating_hours as Record<
            DayKey,
            {
              closed: boolean;
              open: string;
              close: string;
            }
          >
        )?.[day];

        const isToday = highlightToday && day === today;

        return (
          <li
            key={day}
            className={cn("flex justify-between gap-4", isToday && "font-semibold text-foreground")}
          >
            <span>
              {DAY_LABELS[day]}
              {isToday && <span className="sr-only"> (today)</span>}
            </span>

            <span className="tabular-nums">
              {!hours || hours.closed ? "Closed" : `${hours.open}–${hours.close}`}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Desktop: the opening hours are always on show rather than behind a disclosure. */
function HoursList({ shop }: { shop: { operating_hours: unknown } }) {
  return (
    <div className="text-[14px]">
      <h2 className="text-label text-muted-foreground">Opening hours</h2>

      <HoursRows shop={shop} highlightToday className="mt-2" />
    </div>
  );
}

/**
 * The shop's inventory has nothing to show. The Rider only sees parts the shop has marked
 * available, so a shop with nothing here may still stock parts; the copy says only what is true
 * and points to the contact options for the rest.
 */
function InventoryEmpty({
  hasActiveFilter,
  onClear,
}: {
  hasActiveFilter: boolean;
  onClear: () => void;
}) {
  if (hasActiveFilter) {
    return (
      <EmptyState
        compact
        icon={<SearchX />}
        title="No matching parts"
        description="Nothing at this shop matches that search or category."
        action={
          <Button type="button" variant="subtle" onClick={onClear}>
            Clear search and category
          </Button>
        }
      />
    );
  }

  return (
    <EmptyState
      illustration
      compact
      icon={<PackageOpen />}
      title="No parts available right now"
      description="Parts appear here when the shop makes them available. Use the contact options to ask what it has."
    />
  );
}

function InventoryToolbar({
  inventoryQuery,
  inventoryCategory,
  availableCategories,
  updateInventorySearch,
  desktop = false,
}: {
  inventoryQuery: string;
  inventoryCategory: string;
  availableCategories: string[];
  updateInventorySearch: (patch: Partial<z.infer<typeof shopSearchSchema>>) => void;
  desktop?: boolean;
}) {
  return (
    <div className={desktop ? "mt-6 flex items-center justify-between gap-4" : "mt-3 space-y-3"}>
      <div className={desktop ? "w-[220px] shrink-0" : "w-full"}>
        <Select
          value={inventoryCategory}
          onValueChange={(value) =>
            updateInventorySearch({
              category: value === "all" ? undefined : value,
            })
          }
        >
          <SelectTrigger aria-label="Filter this shop's parts by category">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>

            {availableCategories.map((category) => (
              <SelectItem key={category} value={category} className="capitalize">
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className={desktop ? "w-full max-w-[430px]" : "w-full"}>
        <SearchBar
          value={inventoryQuery}
          onChange={(value) =>
            updateInventorySearch({
              q: value ? value : undefined,
            })
          }
          placeholder="Search this shop..."
        />
      </div>
    </div>
  );
}

type InventoryPart = {
  id: string;
  name: string;
  price: number;
  category: string;
  condition: string;
  brand: string | null;
  photo_urls: string[];
  compatible_models: string[];
  quantity: number;
  low_stock_threshold: number;
};

function InventoryGrid({
  parts,
  columns,
  gap,
}: {
  parts: InventoryPart[];
  columns: string;
  gap: string;
}) {
  return (
    <div className={`grid ${columns} ${gap}`}>
      {parts.map((part) => (
        <PartResultCard
          key={part.id}
          layout="grid"
          partId={part.id}
          name={part.name}
          price={part.price}
          category={part.category}
          condition={part.condition}
          brand={part.brand}
          photoPath={part.photo_urls[0]}
          compatibleModels={part.compatible_models}
          quantity={part.quantity}
          lowStockThreshold={part.low_stock_threshold}
        />
      ))}
    </div>
  );
}

function InventorySkeleton({ columns }: { columns: string }) {
  return (
    <div className={`grid ${columns} gap-3`} aria-hidden>
      {Array.from({
        length: 4,
      }).map((_, index) => (
        <Skeleton key={index} className="aspect-[4/5] rounded-card" />
      ))}
    </div>
  );
}

function MobileInventory({
  inventoryQuery,
  inventoryCategory,
  availableCategories,
  updateInventorySearch,
  filteredParts,
  hasActiveFilter,
  isLoading,
}: {
  inventoryQuery: string;
  inventoryCategory: string;
  availableCategories: string[];
  updateInventorySearch: (patch: Partial<z.infer<typeof shopSearchSchema>>) => void;
  filteredParts: InventoryPart[];
  hasActiveFilter: boolean;
  isLoading: boolean;
}) {
  return (
    <>
      <div className="flex items-end justify-between gap-3">
        <h2 className="section-title">Available parts</h2>

        <span className="text-meta text-muted-foreground">
          {filteredParts.length} part
          {filteredParts.length === 1 ? "" : "s"}
        </span>
      </div>

      <InventoryToolbar
        inventoryQuery={inventoryQuery}
        inventoryCategory={inventoryCategory}
        availableCategories={availableCategories}
        updateInventorySearch={updateInventorySearch}
      />

      <div className="mt-4">
        {isLoading ? (
          <InventorySkeleton columns="grid-cols-2" />
        ) : filteredParts.length === 0 ? (
          <InventoryEmpty
            hasActiveFilter={hasActiveFilter}
            onClear={() => updateInventorySearch({ q: undefined, category: undefined })}
          />
        ) : (
          <InventoryGrid parts={filteredParts} columns="grid-cols-2" gap="gap-3" />
        )}
      </div>
    </>
  );
}
