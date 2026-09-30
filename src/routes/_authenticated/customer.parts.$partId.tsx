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
      <div className="px-4 py-5">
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
    <div className="pb-rider-action-dock flex flex-col">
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
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="secondary"
              className="rounded-md px-2 py-0.5 text-[10px] font-semibold capitalize"
            >
              {data.category}
            </Badge>

            <Badge
              variant="outline"
              className="rounded-md px-2 py-0.5 text-[10px] font-semibold capitalize"
            >
              {data.condition}
            </Badge>

            <StockBadge quantity={data.quantity} threshold={data.low_stock_threshold} />
          </div>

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

            <div className="mt-3 flex flex-wrap gap-2">
              {data.compatible_models.map((model) => (
                <span
                  key={model}
                  className="inline-flex min-h-8 items-center rounded-md border border-border bg-card px-2.5 text-[11px] font-semibold"
                >
                  {model}
                </span>
              ))}
            </div>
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

      {shop && (
        <div className="rider-shell-width rider-action-dock-position rider-action-dock-safe fixed inset-x-0 z-30 grid grid-cols-2 gap-2 border-t border-border bg-card/95 px-3 pt-3 backdrop-blur-md">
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
