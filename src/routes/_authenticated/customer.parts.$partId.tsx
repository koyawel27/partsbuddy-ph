import { createFileRoute, Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Navigation,
  Phone,
  SearchX,
  Store,
} from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { DistanceBadge, StockBadge } from "@/components/customer/DistanceBadge";
import { PhotoCarousel } from "@/components/customer/PhotoCarousel";
import { SignedImage } from "@/components/customer/SignedImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePublicPart } from "@/hooks/useCustomerShop";
import { useTrackEvent } from "@/hooks/useTrackEvent";
import { useUserLocation } from "@/hooks/useUserLocation";
import { formatPeso } from "@/lib/validation";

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
    return <div className="p-8 text-center text-sm text-muted-foreground">Loading...</div>;
  }

  if (!data) {
    return (
      <div className="px-4 py-5 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1180px]">
          <button
            type="button"
            onClick={goBack}
            className="mb-4 grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted"
            aria-label="Go back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <EmptyState
            icon={<SearchX className="h-6 w-6" />}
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

  const directionsHref =
    shop?.latitude != null && shop?.longitude != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`
      : shop
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`
        : "#";

  return (
    <div className="pb-rider-action-dock lg:pb-12">
      {/* Mobile */}
      <div className="lg:hidden">
        <div className="relative">
          <button
            onClick={goBack}
            className="absolute left-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <PhotoCarousel paths={data.photo_urls} alt={data.name} />
        </div>

        <div className="px-4 py-4">
          <section className="border-b border-border pb-5">
            <PartBadges
              category={data.category}
              condition={data.condition}
              quantity={data.quantity}
              threshold={data.low_stock_threshold}
            />

            <h1 className="mt-3 text-[22px] font-extrabold leading-[1.12] tracking-[-0.02em]">
              {data.name}
            </h1>

            {data.brand && (
              <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                {data.brand}
              </p>
            )}

            <p className="mt-4 text-[26px] font-extrabold leading-none tabular-nums text-primary">
              {formatPeso(data.price)}
            </p>
          </section>

          {data.compatible_models.length > 0 && (
            <section className="border-b border-border py-5">
              <h2 className="section-title">Compatible models</h2>

              <CompatibilityList models={data.compatible_models} />
            </section>
          )}

          {data.description && (
            <section className="border-b border-border py-5">
              <h2 className="section-title">Part details</h2>

              <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-foreground/85">
                {data.description}
              </p>
            </section>
          )}

          {shop && (
            <section className="py-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                Available from
              </p>

              <SellerLink shop={shop} km={km} />

              <Button asChild variant="outline" className="mt-3 min-h-11 w-full gap-2 rounded-lg">
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    track({
                      eventType: "direction_click",
                      shopId: shop.id,
                    })
                  }
                >
                  <Navigation className="h-4 w-4" />
                  Get directions
                </a>
              </Button>
            </section>
          )}
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden lg:block">
        <div className="mx-auto max-w-[1180px] px-8 py-8 xl:py-10">
          <button
            type="button"
            onClick={goBack}
            className="mb-7 inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-[13px] font-semibold transition-colors hover:bg-muted"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to results
          </button>

          <div className="grid grid-cols-[430px_minmax(0,1fr)] items-start gap-12 xl:grid-cols-[440px_minmax(0,1fr)] xl:gap-16">
            {/* Gallery */}
            <section className="min-w-0">
              <div className="overflow-hidden rounded-2xl border border-border bg-card">
                <PhotoCarousel paths={data.photo_urls} alt={data.name} />
              </div>

              {data.photo_urls.length > 0 && (
                <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
                  Photos are supplied by the shop.
                </p>
              )}
            </section>

            {/* Product information */}
            <section className="min-w-0 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <PartBadges
                  category={data.category}
                  condition={data.condition}
                  quantity={data.quantity}
                  threshold={data.low_stock_threshold}
                />
              </div>

              <h1 className="mt-4 max-w-[620px] text-[34px] font-extrabold leading-[1.08] tracking-[-0.035em]">
                {data.name}
              </h1>

              {data.brand && (
                <p className="mt-2 text-[12px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  {data.brand}
                </p>
              )}

              <p className="mt-6 text-[36px] font-extrabold leading-none tabular-nums text-primary">
                {formatPeso(data.price)}
              </p>

              {/* Facts */}
              <div className="mt-7 grid grid-cols-2 border-y border-border py-4 xl:grid-cols-4">
                <Fact label="Condition" value={data.condition} />

                <Fact
                  label="Availability"
                  value={data.quantity > 0 ? "In stock" : "Out of stock"}
                />

                <Fact label="Category" value={data.category} />

                <div className="min-w-0 px-3 py-2 first:pl-0 xl:last:pr-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Seller distance
                  </p>

                  <div className="mt-2">
                    <DistanceBadge km={km} />
                  </div>
                </div>
              </div>

              {/* Seller */}
              {shop && (
                <>
                  <div className="mt-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                      Available from
                    </p>

                    <Link
                      to="/customer/shops/$shopId"
                      params={{
                        shopId: shop.id,
                      }}
                      className="mt-3 flex items-center gap-4 border-y border-border py-4 transition-colors hover:bg-surface-muted/35"
                    >
                      <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-card p-1">
                        {shop.logo_url ? (
                          <SignedImage
                            bucket="shop-logos"
                            path={shop.logo_url}
                            alt={shop.name}
                            className="h-full w-full rounded-lg object-contain"
                          />
                        ) : (
                          <div className="grid h-full w-full place-items-center rounded-lg bg-primary-soft text-primary">
                            <Store className="h-5 w-5" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-extrabold">{shop.name}</p>

                        <div className="mt-1.5">
                          <DistanceBadge km={km} />
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[12px] font-bold text-primary">
                        View shop
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </Link>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <Button asChild disabled={!shop.phone} className="min-h-11 gap-2 rounded-lg">
                      <a
                        href={shop.phone ? `tel:${shop.phone}` : "#"}
                        onClick={() =>
                          shop.phone &&
                          track({
                            eventType: "call_click",
                            shopId: shop.id,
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
                      disabled={!shop.viber_number}
                      className="min-h-11 gap-2 rounded-lg"
                    >
                      <a
                        href={
                          shop.viber_number
                            ? `viber://chat?number=${encodeURIComponent(
                                shop.viber_number.replace(/^0/, "+63"),
                              )}`
                            : "#"
                        }
                        onClick={() =>
                          shop.viber_number &&
                          track({
                            eventType: "viber_click",
                            shopId: shop.id,
                          })
                        }
                      >
                        <MessageCircle className="h-4 w-4" />
                        Viber
                      </a>
                    </Button>

                    <Button asChild variant="outline" className="min-h-11 gap-2 rounded-lg">
                      <a
                        href={directionsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          track({
                            eventType: "direction_click",
                            shopId: shop.id,
                          })
                        }
                      >
                        <Navigation className="h-4 w-4" />
                        Directions
                      </a>
                    </Button>
                  </div>
                </>
              )}
            </section>
          </div>

          {/* Supporting product information */}
          {(data.description || data.compatible_models.length > 0) && (
            <section className="mt-10 border-t border-border pt-8">
              <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.7fr)]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                    Product information
                  </p>

                  <h2 className="mt-1 text-xl font-extrabold tracking-tight">Description</h2>

                  {data.description ? (
                    <p className="mt-4 max-w-[720px] whitespace-pre-line text-[14px] leading-7 text-foreground/85">
                      {data.description}
                    </p>
                  ) : (
                    <p className="mt-4 text-[13px] text-muted-foreground">
                      No additional description provided by the seller.
                    </p>
                  )}
                </div>

                {data.compatible_models.length > 0 && (
                  <div className="lg:border-l lg:border-border lg:pl-8">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                      Fitment
                    </p>

                    <h2 className="mt-1 text-lg font-extrabold">Compatible models</h2>

                    <CompatibilityList models={data.compatible_models} />
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>

      {shop && (
        <div className="rider-shell-width rider-action-dock-position rider-action-dock-safe fixed inset-x-0 z-30 grid grid-cols-2 gap-2 border-t border-border bg-card/95 px-3 pt-3 backdrop-blur-md lg:hidden">
          <Button asChild disabled={!shop.phone} className="min-h-11 gap-2 rounded-lg">
            <a
              href={shop.phone ? `tel:${shop.phone}` : "#"}
              onClick={() =>
                shop.phone &&
                track({
                  eventType: "call_click",
                  shopId: shop.id,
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
            disabled={!shop.viber_number}
            className="min-h-11 gap-2 rounded-lg"
          >
            <a
              href={
                shop.viber_number
                  ? `viber://chat?number=${encodeURIComponent(
                      shop.viber_number.replace(/^0/, "+63"),
                    )}`
                  : "#"
              }
              onClick={() =>
                shop.viber_number &&
                track({
                  eventType: "viber_click",
                  shopId: shop.id,
                })
              }
            >
              <MessageCircle className="h-4 w-4" />
              Viber
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}

function PartBadges({
  category,
  condition,
  quantity,
  threshold,
}: {
  category: string;
  condition: string;
  quantity: number;
  threshold: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge
        variant="secondary"
        className="rounded-md px-2 py-0.5 text-[10px] font-semibold capitalize"
      >
        {category}
      </Badge>

      <Badge
        variant="outline"
        className="rounded-md px-2 py-0.5 text-[10px] font-semibold capitalize"
      >
        {condition}
      </Badge>

      <StockBadge quantity={quantity} threshold={threshold} />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 px-3 py-2 first:pl-0">
      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        {label}
      </p>

      <p className="mt-2 truncate text-[13px] font-bold capitalize">{value}</p>
    </div>
  );
}

function CompatibilityList({ models }: { models: string[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {models.map((model) => (
        <span
          key={model}
          className="inline-flex min-h-8 items-center rounded-md border border-border bg-card px-2.5 text-[11px] font-semibold"
        >
          {model}
        </span>
      ))}
    </div>
  );
}

function SellerLink({
  shop,
  km,
}: {
  shop: {
    id: string;
    name: string;
    logo_url: string | null;
  };
  km: number | null;
}) {
  return (
    <Link
      to="/customer/shops/$shopId"
      params={{
        shopId: shop.id,
      }}
      className="mt-3 flex min-h-[70px] items-center gap-3 border-y border-border py-3 transition-colors hover:bg-surface-muted/40 active:bg-primary-soft/40"
    >
      <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-card p-1">
        {shop.logo_url ? (
          <SignedImage
            bucket="shop-logos"
            path={shop.logo_url}
            alt={shop.name}
            className="h-full w-full rounded-lg object-contain"
          />
        ) : (
          <div className="grid h-full w-full place-items-center rounded-lg bg-primary-soft text-primary">
            <Store className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[14px] font-extrabold">{shop.name}</p>

        <div className="mt-1.5">
          <DistanceBadge km={km} />
        </div>
      </div>

      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
