import { createFileRoute, Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, SearchX, Store } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { ContactActions, ContactBar, type ContactShop } from "@/components/customer/ContactActions";
import { DistanceBadge } from "@/components/customer/DistanceBadge";
import { PhotoCarousel } from "@/components/customer/PhotoCarousel";
import { SignedImage } from "@/components/customer/SignedImage";
import { AnswerLine } from "@/components/system/AnswerLine";
import { CategoryIcon, type PartCategory } from "@/components/system/CategoryIcon";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import { PhotoTile } from "@/components/system/PhotoTile";
import { StatusText } from "@/components/system/StatusText";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicPart } from "@/hooks/useCustomerShop";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useTrackEvent } from "@/hooks/useTrackEvent";
import { useUserLocation } from "@/hooks/useUserLocation";
import { computeOpenStatus } from "@/lib/shop-hours";
import { CATEGORIES, formatPeso } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/customer/parts/$partId")({
  head: () => ({
    meta: [
      {
        title: "Part Detail — PartsPH",
      },
      {
        name: "description",
        content: "View part details on PartsPH.",
      },
      {
        property: "og:title",
        content: "Part Detail — PartsPH",
      },
      {
        property: "og:description",
        content: "View part details on PartsPH.",
      },
      {
        name: "robots",
        content: "noindex",
      },
    ],
  }),

  component: PartDetail,
});

const CATEGORY_LABEL = new Map<string, string>(CATEGORIES.map((c) => [c.value, c.label]));

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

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

function PartDetail() {
  const { partId } = Route.useParams();

  const router = useRouter();
  const canGoBack = useCanGoBack();

  const { data, isLoading } = usePublicPart(partId);

  const loc = useUserLocation();

  const track = useTrackEvent();

  // One responsive tree: the layout that does not fit is never mounted, so the photos are
  // signed once.
  const isDesktop = useIsDesktop();

  useEffect(() => {
    if (data?.id) {
      track({
        eventType: "part_view",
        partId: data.id,
        shopId: data.shops?.id ?? null,
      });
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.id]);

  function goBack() {
    if (canGoBack) {
      router.history.back();
      return;
    }

    router.navigate({
      to: "/customer/search",
      search: {
        q: "",
        radius: 25,
        sort: "nearest",
        view: "list",
      },
    });
  }

  const km = useMemo(() => {
    if (!loc.location || !data?.shops?.latitude || !data?.shops?.longitude) {
      return null;
    }

    return (
      Math.round(
        haversine(loc.location, {
          lat: data.shops.latitude,
          lng: data.shops.longitude,
        }) * 10,
      ) / 10
    );
  }, [loc.location, data]);

  if (isLoading) {
    return <PartDetailSkeleton desktop={isDesktop} />;
  }

  if (!data) {
    return (
      <div className="px-4 py-5 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1180px]">
          <button
            type="button"
            onClick={goBack}
            className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-card text-foreground shadow-rest transition-colors hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Go back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <EmptyState
            icon={<SearchX />}
            title="Part not found"
            description="This listing may have been removed, sold, or is no longer available."
            action={
              <Button asChild className="min-h-11">
                <Link
                  to="/customer/search"
                  search={{
                    q: "",
                    radius: 25,
                    sort: "nearest",
                    view: "list",
                  }}
                >
                  Browse available parts
                </Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const shop = data.shops;

  const glyph = (CATEGORY_LABEL.has(data.category) ? data.category : "other") as PartCategory;

  if (!isDesktop) {
    return (
      <div className="pb-contact-bar">
        <div className="relative bg-surface-muted">
          <button
            type="button"
            onClick={goBack}
            className="absolute left-3 top-[max(0.75rem,env(safe-area-inset-top))] z-10 grid h-11 w-11 place-items-center rounded-full bg-card text-foreground shadow-raised transition-transform duration-(--duration-quick) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-95"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <PhotoCarousel
            paths={data.photo_urls}
            alt={data.name}
            aspectClassName="aspect-[4/3] md:aspect-[2/1]"
            fallback={<CategoryIcon category={glyph} className="h-16 w-16" />}
          />
        </div>

        {/* The panel overlaps the photo; its top corners use the sheet radius. */}
        <div className="relative -mt-5 rounded-t-sheet bg-background px-4 pb-6 pt-5">
          <h1 className="break-words text-title">{data.name}</h1>

          {data.brand && <p className="mt-1 text-meta text-muted-foreground">{data.brand}</p>}

          {data.compatible_models.length > 0 && <FitmentTags models={data.compatible_models} />}

          <div className="mt-4 flex items-center gap-3">
            <p className="text-price-lg tabular-nums">{formatPeso(data.price)}</p>

            <Badge variant="secondary" className="capitalize">
              {data.condition}
            </Badge>
          </div>

          <AnswerLine
            className="mt-2 text-[14px]"
            quantity={data.quantity}
            lowStockThreshold={data.low_stock_threshold}
          />

          {shop && <SellerCard shop={shop} km={km} />}

          <GroupedList className="mt-4">
            <GroupedListItem>
              <SpecRow
                label="Category"
                value={
                  <span className="inline-flex items-center gap-1.5">
                    <CategoryIcon category={glyph} className="h-[18px] w-[18px]" />
                    {CATEGORY_LABEL.get(data.category) ?? titleCase(data.category)}
                  </span>
                }
              />
            </GroupedListItem>

            <GroupedListItem>
              <SpecRow label="Condition" value={titleCase(data.condition)} />
            </GroupedListItem>

            {data.brand && (
              <GroupedListItem>
                <SpecRow label="Brand" value={data.brand} />
              </GroupedListItem>
            )}
          </GroupedList>

          {data.description && (
            <section className="mt-6">
              <h2 className="section-title">Part details</h2>

              <p className="mt-2 whitespace-pre-line break-words text-body text-foreground/85">
                {data.description}
              </p>
            </section>
          )}
        </div>

        {shop && <ContactBar shop={shop} />}
      </div>
    );
  }

  return (
    <div className="pb-12">
      <div className="rider-desktop-container pt-6">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex h-10 items-center gap-1.5 rounded-field bg-card pl-2.5 pr-3.5 text-[14px] font-semibold shadow-rest transition-colors hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ChevronLeft aria-hidden className="h-4 w-4" />
          Back
        </button>

        <div className="mt-5 grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-start gap-10 xl:gap-14">
          {/* Photos and specifications */}
          <div className="min-w-0">
            <div className="overflow-hidden rounded-card bg-surface-muted shadow-rest">
              <PhotoCarousel
                paths={data.photo_urls}
                alt={data.name}
                aspectClassName="aspect-[4/3]"
                fallback={<CategoryIcon category={glyph} className="h-16 w-16" />}
              />
            </div>

            {data.photo_urls.length > 0 && (
              <p className="mt-2 text-meta text-muted-foreground">
                Photos are supplied by the shop.
              </p>
            )}

            <GroupedList className="mt-6">
              <GroupedListItem>
                <SpecRow
                  label="Category"
                  value={
                    <span className="inline-flex items-center gap-1.5">
                      <CategoryIcon category={glyph} className="h-[18px] w-[18px]" />
                      {CATEGORY_LABEL.get(data.category) ?? titleCase(data.category)}
                    </span>
                  }
                />
              </GroupedListItem>

              <GroupedListItem>
                <SpecRow label="Condition" value={titleCase(data.condition)} />
              </GroupedListItem>

              {data.brand && (
                <GroupedListItem>
                  <SpecRow label="Brand" value={data.brand} />
                </GroupedListItem>
              )}
            </GroupedList>
          </div>

          {/* The answer, the seller and the ways to reach them */}
          <div className="min-w-0">
            <h1 className="break-words text-title">{data.name}</h1>

            {data.brand && <p className="mt-1 text-meta text-muted-foreground">{data.brand}</p>}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <p className="text-price-lg tabular-nums">{formatPeso(data.price)}</p>

              <Badge variant="secondary" className="capitalize">
                {data.condition}
              </Badge>
            </div>

            <AnswerLine
              className="mt-2 text-[14px]"
              quantity={data.quantity}
              lowStockThreshold={data.low_stock_threshold}
            />

            {data.compatible_models.length > 0 && (
              <section className="mt-5">
                <h2 className="text-label text-muted-foreground">Fits</h2>

                <FitmentTags models={data.compatible_models} showIcon={false} />
              </section>
            )}

            {shop && (
              <section aria-label="Seller" className="mt-6">
                <SellerPanel shop={shop} km={km} />
              </section>
            )}

            {data.description && (
              <section className="mt-8">
                <h2 className="section-title">Part details</h2>

                <p className="mt-2 max-w-[65ch] whitespace-pre-line break-words text-body text-foreground/85">
                  {data.description}
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PartDetailSkeleton({ desktop }: { desktop: boolean }) {
  if (desktop) {
    return (
      <div aria-busy="true" aria-label="Loading part" className="rider-desktop-container pt-6">
        <Skeleton className="h-10 w-20 rounded-field" />

        <div className="mt-5 grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-start gap-10 xl:gap-14">
          <div className="space-y-4">
            <Skeleton className="aspect-[4/3] w-full rounded-card" />
            <Skeleton className="h-28 w-full rounded-card" />
          </div>

          <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-9 w-1/4" />
            <Skeleton className="h-36 w-full rounded-card" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div aria-busy="true" aria-label="Loading part">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />

      <div className="relative -mt-5 space-y-3 rounded-t-sheet bg-background px-4 pb-6 pt-5">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-9 w-1/3" />
        <Skeleton className="h-20 w-full rounded-card" />
        <Skeleton className="h-28 w-full rounded-card" />
      </div>
    </div>
  );
}

const FITMENT_LIMIT = 6;

/** Compatible-model tags. Long lists collapse to the first few with an inline "+N more". */
function FitmentTags({ models, showIcon = true }: { models: string[]; showIcon?: boolean }) {
  const [expanded, setExpanded] = useState(false);

  const hidden = Math.max(0, models.length - FITMENT_LIMIT);
  const shown = expanded ? models : models.slice(0, FITMENT_LIMIT);

  return (
    <ul aria-label="Compatible models" className="mt-3 flex flex-wrap items-center gap-1.5">
      {showIcon && (
        <li aria-hidden className="grid place-items-center pr-0.5 text-muted-foreground">
          <CategoryIcon category="scooter" className="h-[18px] w-[18px]" />
        </li>
      )}

      {shown.map((model) => (
        <li key={model}>
          <Badge variant="secondary" className="min-h-7 break-all text-[13px]">
            {model}
          </Badge>
        </li>
      ))}

      {hidden > 0 && (
        <li>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((open) => !open)}
            className="min-h-11 rounded-touch px-2 text-[13px] font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {expanded ? "Show fewer" : `+${hidden} more`}
          </button>
        </li>
      )}
    </ul>
  );
}

function SpecRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <dl className="flex items-center justify-between gap-4 text-[14px]">
      <dt className="text-muted-foreground">{label}</dt>

      <dd className="min-w-0 text-right font-semibold">{value}</dd>
    </dl>
  );
}

function ShopLogoTile({ name, logoUrl }: { name: string; logoUrl: string | null }) {
  return (
    <PhotoTile className="grid h-12 w-12 place-items-center p-1">
      {logoUrl ? (
        <SignedImage
          bucket="shop-logos"
          path={logoUrl}
          alt={name}
          className="h-full w-full rounded-tag object-contain"
          fallback={<Store aria-hidden className="h-5 w-5 text-primary" />}
        />
      ) : (
        <Store aria-hidden className="h-5 w-5 text-primary" />
      )}
    </PhotoTile>
  );
}

function SellerCard({
  shop,
  km,
}: {
  shop: {
    id: string;
    name: string;
    logo_url: string | null;
    operating_hours: Parameters<typeof computeOpenStatus>[0];
  };
  km: number | null;
}) {
  const openStatus = computeOpenStatus(shop.operating_hours);

  return (
    <Link
      to="/customer/shops/$shopId"
      params={{
        shopId: shop.id,
      }}
      className="mt-5 flex min-h-[76px] items-center gap-3 rounded-card bg-card p-3 shadow-rest transition-[background-color,transform] duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.99]"
    >
      <ShopLogoTile name={shop.name} logoUrl={shop.logo_url} />

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 break-words text-name">{shop.name}</p>

        <div className="mt-1">
          <DistanceBadge km={km} />
        </div>

        {openStatus && (
          <p className="mt-1">
            {openStatus.isOpen ? (
              <StatusText tone="ok">
                {openStatus.closesAt ? `Open until ${openStatus.closesAt}` : "Open now"}
              </StatusText>
            ) : (
              <StatusText tone="neutral">Closed now</StatusText>
            )}
          </p>
        )}
      </div>

      <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
    </Link>
  );
}

/** Desktop seller panel: the shop, its open status and every contact channel in one card. */
function SellerPanel({
  shop,
  km,
}: {
  shop: {
    id: string;
    name: string;
    logo_url: string | null;
    operating_hours: Parameters<typeof computeOpenStatus>[0];
  } & ContactShop;
  km: number | null;
}) {
  const openStatus = computeOpenStatus(shop.operating_hours);

  return (
    <div className="rounded-card bg-card p-4 shadow-rest">
      <Link
        to="/customer/shops/$shopId"
        params={{
          shopId: shop.id,
        }}
        className="-m-1 flex items-center gap-3 rounded-touch p-1 transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ShopLogoTile name={shop.name} logoUrl={shop.logo_url} />

        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 break-words text-name">{shop.name}</p>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
            <DistanceBadge km={km} />

            {openStatus &&
              (openStatus.isOpen ? (
                <StatusText tone="ok">
                  {openStatus.closesAt ? `Open until ${openStatus.closesAt}` : "Open now"}
                </StatusText>
              ) : (
                <StatusText tone="neutral">Closed now</StatusText>
              ))}
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-0.5 text-[14px] font-semibold text-primary">
          View shop
          <ChevronRight aria-hidden className="h-4 w-4" />
        </span>
      </Link>

      <ContactActions shop={shop} layout="grid" className="mt-4" />
    </div>
  );
}
