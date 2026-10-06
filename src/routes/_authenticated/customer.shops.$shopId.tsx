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
  ChevronLeft,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Store,
} from "lucide-react";
import { z } from "zod";

import { EmptyState } from "@/components/EmptyState";
import { DistanceBadge } from "@/components/customer/DistanceBadge";
import { FavoriteButton } from "@/components/customer/FavoriteButton";
import { PartGridCard } from "@/components/customer/PartGridCard";
import { SearchBar } from "@/components/customer/SearchBar";
import { SignedImage } from "@/components/customer/SignedImage";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePublicShop, usePublicShopParts } from "@/hooks/useCustomerShop";
import { useTrackEvent } from "@/hooks/useTrackEvent";
import { useUserLocation } from "@/hooks/useUserLocation";
import { SHOW_VERIFIED_BADGE } from "@/lib/trust";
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
        title: "Shop — PartsPH",
      },
      {
        name: "description",
        content: "Browse parts at this shop on PartsPH.",
      },
      {
        property: "og:title",
        content: "Shop — PartsPH",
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

type OperatingHours = Record<
  string,
  {
    closed: boolean;
    open: string;
    close: string;
  }
>;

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
    return <div className="p-8 text-center text-sm text-muted-foreground">Loading...</div>;
  }

  if (!shop) {
    return (
      <div className="px-4 py-5 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1220px]">
          <button
            type="button"
            onClick={goBack}
            className="mb-4 grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted"
            aria-label="Go back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <EmptyState
            icon={<Store className="h-6 w-6" />}
            title="Shop not found"
            description="This shop may be temporarily unavailable, closed, or no longer listed on PartsPH."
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

  const directionsHref =
    shop.latitude != null && shop.longitude != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`;

  return (
    <div className="pb-6">
      {/* MOBILE */}
      <div className="lg:hidden">
        <div className="relative z-0 h-24 overflow-visible bg-primary">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-br from-primary to-primary/60"
          />

          <button
            onClick={goBack}
            className="absolute left-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/30 text-white backdrop-blur"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="absolute right-3 top-3 z-10">
            <FavoriteButton shopId={shop.id} className="bg-white/95" />
          </div>
        </div>

        <div className="relative z-20 -mt-8 px-4">
          <ShopLogo shop={shop} size="mobile" />

          <div className="mt-4">
            <ShopTitle shop={shop} mobile />
          </div>

          <section className="mt-5 border-y border-border py-4 text-[13px]">
            <AddressBlock shop={shop} km={km} mobile />

            {(shop.phone || shop.viber_number || shop.facebook_url) && (
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 pl-[26px]">
                {shop.phone && (
                  <a
                    href={`tel:${shop.phone}`}
                    className="inline-flex min-h-8 items-center gap-1.5 text-[12px] font-bold text-primary"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {shop.phone}
                  </a>
                )}

                {shop.viber_number && (
                  <a
                    href={`viber://chat?number=${encodeURIComponent(
                      shop.viber_number.replace(/^0/, "+63"),
                    )}`}
                    className="inline-flex min-h-8 items-center gap-1.5 text-[12px] font-bold text-primary"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Viber
                  </a>
                )}

                {shop.facebook_url && (
                  <a
                    href={shop.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center gap-1.5 text-[12px] font-bold text-primary"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Facebook
                  </a>
                )}
              </div>
            )}

            <HoursBlock shop={shop} openStatus={openStatus} mobile />
          </section>

          <ShopActions
            shop={shop}
            shopId={shopId}
            directionsHref={directionsHref}
            track={track}
            mobile
          />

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

          <div className="mt-7 border-t border-border py-5 text-center">
            <Link to="/customer" className="text-[12px] font-semibold text-muted-foreground">
              Back to home
            </Link>
          </div>
        </div>
      </div>

      {/* DESKTOP */}
      <div className="hidden lg:block">
        <div className="mx-auto max-w-[1220px] px-8 py-8 xl:py-10">
          <button
            type="button"
            onClick={goBack}
            className="mb-7 inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-[13px] font-semibold transition-colors hover:bg-muted"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>

          {/* Shop profile */}
          <section className="grid grid-cols-[minmax(0,1fr)_360px] gap-10 border-b border-border pb-9 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-14">
            <div className="min-w-0">
              <div className="flex items-start gap-5">
                <ShopLogo shop={shop} size="desktop" />

                <div className="min-w-0 pt-1">
                  <ShopTitle shop={shop} />
                </div>
              </div>

              <div className="mt-7 max-w-[760px]">
                <AddressBlock shop={shop} km={km} />

                <HoursBlock shop={shop} openStatus={openStatus} />
              </div>
            </div>

            <aside className="border-l border-border pl-8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                    Contact shop
                  </p>

                  <h2 className="mt-1 text-lg font-extrabold">Reach the seller</h2>
                </div>

                <FavoriteButton shopId={shop.id} />
              </div>

              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                Contact the shop directly or get directions to visit in person.
              </p>

              <ShopActions
                shop={shop}
                shopId={shopId}
                directionsHref={directionsHref}
                track={track}
              />
            </aside>
          </section>

          {/* Inventory */}
          <section className="pt-9">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                  Shop inventory
                </p>

                <h2 className="mt-1 text-[24px] font-extrabold tracking-tight">Available parts</h2>

                <p className="mt-1 text-[13px] text-muted-foreground">
                  Browse parts currently listed by {shop.name}.
                </p>
              </div>

              <span className="shrink-0 text-[12px] font-bold text-muted-foreground">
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

            <div className="mt-6">
              {partsQuery.isLoading ? (
                <DesktopSkeletonGrid />
              ) : filteredParts.length === 0 ? (
                <EmptyState
                  title={
                    hasActiveFilter
                      ? "No matching parts found."
                      : "This shop hasn't listed any parts yet."
                  }
                  compact
                />
              ) : (
                <DesktopPartGrid parts={filteredParts} />
              )}
            </div>
          </section>

          <div className="mt-10 border-t border-border py-6 text-center">
            <Link
              to="/customer"
              className="text-[12px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShopLogo({
  shop,
  size,
}: {
  shop: {
    name: string;
    logo_url: string | null;
  };
  size: "mobile" | "desktop";
}) {
  const sizeClass =
    size === "desktop" ? "h-24 w-24 rounded-2xl border-2" : "h-20 w-20 rounded-2xl border-4";

  return (
    <div
      className={`grid shrink-0 place-items-center overflow-hidden border-background bg-card shadow-sm ${sizeClass}`}
    >
      {shop.logo_url ? (
        <SignedImage
          bucket="shop-logos"
          path={shop.logo_url}
          alt={shop.name}
          className="h-full w-full object-contain"
        />
      ) : (
        <div className="grid h-full w-full place-items-center bg-secondary text-muted-foreground">
          <Store className="h-6 w-6" />
        </div>
      )}
    </div>
  );
}

function ShopTitle({
  shop,
  mobile = false,
}: {
  shop: {
    name: string;
    description: string | null;
    is_verified: boolean;
  };
  mobile?: boolean;
}) {
  return (
    <>
      <div className="flex items-center gap-2">
        <h1
          className={
            mobile ? "text-xl font-bold" : "text-[28px] font-extrabold tracking-[-0.025em]"
          }
        >
          {shop.name}
        </h1>

        {SHOW_VERIFIED_BADGE && shop.is_verified && (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
        )}
      </div>

      {shop.description && (
        <p
          className={`mt-2 leading-relaxed text-muted-foreground ${
            mobile ? "text-sm" : "max-w-[650px] text-[14px]"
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
      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

      <div className="min-w-0">
        <p
          className={
            mobile ? "text-[13px] leading-relaxed" : "text-[14px] font-medium leading-relaxed"
          }
        >
          {shop.address}
        </p>

        <div className="mt-2">
          <DistanceBadge km={km} />
        </div>
      </div>
    </div>
  );
}

function HoursBlock({
  shop,
  openStatus,
  mobile = false,
}: {
  shop: {
    operating_hours: unknown;
  };
  openStatus: {
    isOpen: boolean;
  } | null;
  mobile?: boolean;
}) {
  if (!openStatus) {
    return null;
  }

  return (
    <details
      className={
        mobile
          ? "mt-3 border-t border-border pt-3 text-[12px]"
          : "mt-5 border-t border-border pt-4 text-[12px]"
      }
    >
      <summary
        className={
          openStatus.isOpen
            ? "cursor-pointer font-bold text-success"
            : "cursor-pointer font-bold text-destructive"
        }
      >
        {openStatus.isOpen ? "Open now" : "Closed"} · View hours
      </summary>

      <ul className="mt-3 max-w-[520px] space-y-1.5 text-muted-foreground">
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

          return (
            <li key={day} className="flex justify-between gap-4">
              <span>{DAY_LABELS[day]}</span>

              <span>{!hours || hours.closed ? "Closed" : `${hours.open}–${hours.close}`}</span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function ShopActions({
  shop,
  shopId,
  directionsHref,
  track,
  mobile = false,
}: {
  shop: {
    phone: string | null;
    viber_number: string | null;
    facebook_url: string | null;
  };
  shopId: string;
  directionsHref: string;
  track: ReturnType<typeof useTrackEvent>;
  mobile?: boolean;
}) {
  return (
    <div className={mobile ? "mt-4 grid grid-cols-2 gap-2" : "mt-6 grid grid-cols-2 gap-2"}>
      <Button asChild variant="default" className="min-h-11 gap-1.5 rounded-lg">
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            track({
              eventType: "direction_click",
              shopId,
            })
          }
        >
          <Navigation className="h-4 w-4" />
          Directions
        </a>
      </Button>

      <Button
        asChild
        variant="outline"
        className="min-h-11 gap-1.5 rounded-lg"
        disabled={!shop.phone}
      >
        <a
          href={shop.phone ? `tel:${shop.phone}` : "#"}
          onClick={() =>
            shop.phone &&
            track({
              eventType: "call_click",
              shopId,
            })
          }
        >
          <Phone className="h-4 w-4" />
          Call
        </a>
      </Button>

      <Button
        asChild
        variant="outline"
        className="min-h-11 gap-1.5 rounded-lg"
        disabled={!shop.viber_number}
      >
        <a
          href={
            shop.viber_number
              ? `viber://chat?number=${encodeURIComponent(shop.viber_number.replace(/^0/, "+63"))}`
              : "#"
          }
          onClick={() =>
            shop.viber_number &&
            track({
              eventType: "viber_click",
              shopId,
            })
          }
        >
          <MessageCircle className="h-4 w-4" />
          Viber
        </a>
      </Button>

      <Button
        asChild
        variant="outline"
        className="min-h-11 gap-1.5 rounded-lg"
        disabled={!shop.facebook_url}
      >
        <a
          href={shop.facebook_url ?? "#"}
          target={shop.facebook_url ? "_blank" : undefined}
          rel={shop.facebook_url ? "noopener noreferrer" : undefined}
        >
          <ExternalLink className="h-4 w-4" />
          Facebook
        </a>
      </Button>
    </div>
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
    <div className={desktop ? "mt-6 flex items-center justify-between gap-4" : "mt-4 space-y-3"}>
      <div className={desktop ? "w-[220px] shrink-0" : "w-full"}>
        <Select
          value={inventoryCategory}
          onValueChange={(value) =>
            updateInventorySearch({
              category: value === "all" ? undefined : value,
            })
          }
        >
          <SelectTrigger className="h-11 bg-card">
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

function DesktopPartGrid({
  parts,
}: {
  parts: Array<{
    id: string;
    name: string;
    price: number;
    photo_urls: string[];
    quantity: number;
    low_stock_threshold: number;
  }>;
}) {
  return (
    <div className="grid grid-cols-3 gap-4 xl:grid-cols-4">
      {parts.map((part) => (
        <PartGridCard
          key={part.id}
          partId={part.id}
          name={part.name}
          price={part.price}
          photoPath={part.photo_urls[0]}
          quantity={part.quantity}
          threshold={part.low_stock_threshold}
        />
      ))}
    </div>
  );
}

function DesktopSkeletonGrid() {
  return (
    <div className="grid grid-cols-3 gap-4 xl:grid-cols-4">
      {Array.from({
        length: 8,
      }).map((_, index) => (
        <div key={index} className="aspect-[4/5] animate-pulse rounded-lg bg-muted" />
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
  filteredParts: Array<{
    id: string;
    name: string;
    price: number;
    photo_urls: string[];
    quantity: number;
    low_stock_threshold: number;
    category: string;
  }>;
  hasActiveFilter: boolean;
  isLoading: boolean;
}) {
  return (
    <>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
          Shop inventory
        </p>

        <div className="mt-1 flex items-end justify-between gap-3">
          <h2 className="section-title">Available parts</h2>

          <span className="text-[11px] font-semibold text-muted-foreground">
            {filteredParts.length} part
            {filteredParts.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <InventoryToolbar
        inventoryQuery={inventoryQuery}
        inventoryCategory={inventoryCategory}
        availableCategories={availableCategories}
        updateInventorySearch={updateInventorySearch}
      />

      <div className="mt-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({
              length: 4,
            }).map((_, index) => (
              <div key={index} className="aspect-[4/5] animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : filteredParts.length === 0 ? (
          <EmptyState
            title={
              hasActiveFilter
                ? "No matching parts found."
                : "This shop hasn't listed any parts yet."
            }
            compact
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredParts.map((part) => (
              <PartGridCard
                key={part.id}
                partId={part.id}
                name={part.name}
                price={part.price}
                photoPath={part.photo_urls[0]}
                quantity={part.quantity}
                threshold={part.low_stock_threshold}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function computeOpenStatus(hours: OperatingHours | null | undefined) {
  if (!hours) {
    return null;
  }

  const now = new Date();

  const dayKey = (["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const)[now.getDay()];

  const today = hours[dayKey];

  if (!today || today.closed) {
    return {
      isOpen: false,
    };
  }

  const [openHour, openMinute] = today.open.split(":").map(Number);

  const [closeHour, closeMinute] = today.close.split(":").map(Number);

  const current = now.getHours() * 60 + now.getMinutes();

  return {
    isOpen: current >= openHour * 60 + openMinute && current <= closeHour * 60 + closeMinute,
  };
}
