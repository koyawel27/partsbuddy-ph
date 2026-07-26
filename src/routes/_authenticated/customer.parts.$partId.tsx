import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { ChevronLeft, MessageCircle, Navigation, Phone, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PhotoCarousel } from "@/components/customer/PhotoCarousel";
import { SignedImage } from "@/components/customer/SignedImage";
import { StockBadge, DistanceBadge } from "@/components/customer/DistanceBadge";
import { usePublicPart } from "@/hooks/useCustomerShop";
import { useUserLocation } from "@/hooks/useUserLocation";
import { formatPeso } from "@/lib/validation";
import { useTrackEvent } from "@/hooks/useTrackEvent";

export const Route = createFileRoute("/_authenticated/customer/parts/$partId")({
  head: () => ({
    meta: [
      { title: "Part Detail — PartsPH" },
      { name: "description", content: "View part details on PartsPH." },
      { property: "og:title", content: "Part Detail — PartsPH" },
      { property: "og:description", content: "View part details on PartsPH." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PartDetail,
});

function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function PartDetail() {
  const { partId } = Route.useParams();
  const router = useRouter();
  const { data, isLoading } = usePublicPart(partId);
  const loc = useUserLocation();
  const track = useTrackEvent();
  useEffect(() => {
    if (data?.id) track({ eventType: "part_view", partId: data.id, shopId: data.shops?.id ?? null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.id]);

  const km = useMemo(() => {
    if (!loc.location || !data?.shops?.latitude || !data?.shops?.longitude) return null;
    return Math.round(haversine(loc.location, { lat: data.shops.latitude, lng: data.shops.longitude }) * 10) / 10;
  }, [loc.location, data]);

  if (isLoading) return <div className="p-8 text-center text-sm text-muted-foreground">Loading...</div>;
  if (!data) return <div className="p-8 text-center text-sm text-muted-foreground">Part not found.</div>;

  const shop = data.shops;
  const directionsHref =
    shop?.latitude != null && shop?.longitude != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`
      : shop
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`
        : "#";

  return (
    <div className="flex flex-col pb-24">
      <div className="relative">
        <button
          onClick={() => router.history.back()}
          className="absolute left-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/40 text-white backdrop-blur"
          aria-label="Back"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <PhotoCarousel paths={data.photo_urls} alt={data.name} />
      </div>

      <div className="space-y-4 p-4">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary" className="rounded-full text-[10px] capitalize">{data.category}</Badge>
            <Badge variant="outline" className="rounded-full text-[10px] capitalize">{data.condition}</Badge>
            <StockBadge quantity={data.quantity} threshold={data.low_stock_threshold} />
          </div>
          <h1 className="mt-2 text-xl font-bold leading-tight">{data.name}</h1>
          {data.brand && <p className="mt-0.5 text-sm text-muted-foreground">{data.brand}</p>}
          <p className="mt-2 text-2xl font-bold text-primary">{formatPeso(data.price)}</p>
        </div>

        {data.compatible_models.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Fits
            </h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {data.compatible_models.map((m) => (
                <Badge key={m} variant="outline" className="rounded-full">{m}</Badge>
              ))}
            </div>
          </div>
        )}

        {data.description && (
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Description
            </h2>
            <p className="mt-1 whitespace-pre-line text-sm">{data.description}</p>
          </div>
        )}

        <hr className="border-border" />

        {shop && (
          <Card className="flex items-center gap-3 p-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full">
              {shop.logo_url ? (
                <SignedImage bucket="shop-logos" path={shop.logo_url} alt={shop.name} className="h-12 w-12 object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center bg-secondary text-muted-foreground">
                  <Store className="h-5 w-5" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{shop.name}</p>
              <div className="mt-1"><DistanceBadge km={km} /></div>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/customer/shops/$shopId" params={{ shopId: shop.id }}>View shop</Link>
            </Button>
          </Card>
        )}

        {shop && (
          <Button asChild variant="outline" className="w-full gap-2">
            <a href={directionsHref} target="_blank" rel="noopener noreferrer" onClick={() => track({ eventType: "direction_click", shopId: shop.id })}>
              <Navigation className="h-4 w-4" /> Get directions
            </a>
          </Button>
        )}
      </div>

      {shop && (
        <div className="fixed bottom-14 left-1/2 z-30 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-2 gap-2 border-t border-border bg-card p-3">
          <Button asChild disabled={!shop.phone} className="gap-2">
            <a href={shop.phone ? `tel:${shop.phone}` : "#"} onClick={() => shop.phone && track({ eventType: "call_click", shopId: shop.id })}>
              <Phone className="h-4 w-4" /> Call
            </a>
          </Button>
          <Button asChild variant="outline" disabled={!shop.viber_number} className="gap-2">
            <a
              href={shop.viber_number ? `viber://chat?number=${encodeURIComponent(shop.viber_number.replace(/^0/, "+63"))}` : "#"}
              onClick={() => shop.viber_number && track({ eventType: "viber_click", shopId: shop.id })}
            >
              <MessageCircle className="h-4 w-4" /> Viber
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
