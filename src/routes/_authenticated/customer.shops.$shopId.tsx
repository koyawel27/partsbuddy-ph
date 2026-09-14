import { createFileRoute, Link, useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  ChevronLeft, CheckCircle2, MapPin, Phone, MessageCircle, Navigation, Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SignedImage } from "@/components/customer/SignedImage";
import { FavoriteButton } from "@/components/customer/FavoriteButton";
import { PartGridCard } from "@/components/customer/PartGridCard";
import { EmptyState } from "@/components/EmptyState";
import { SearchBar } from "@/components/customer/SearchBar";
import { usePublicShop, usePublicShopParts } from "@/hooks/useCustomerShop";
import { useUserLocation } from "@/hooks/useUserLocation";
import { DAY_LABELS, DAYS, type DayKey } from "@/lib/validation";
import { useTrackEvent } from "@/hooks/useTrackEvent";
import { useEffect } from "react";
import { z } from "zod";

const shopSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
  tab: z.enum(["all", "cat"]).optional().catch(undefined),
});

export const Route = createFileRoute("/_authenticated/customer/shops/$shopId")({
  validateSearch: (s: Partial<z.infer<typeof shopSearchSchema>>) => shopSearchSchema.parse(s),
  head: ({ params }) => ({
    meta: [
      { title: `Shop — PartsPH` },
      { name: "description", content: `Browse parts at this shop on PartsPH.` },
      { property: "og:title", content: `Shop — PartsPH` },
      { property: "og:description", content: `Browse parts at this shop.` },
      { name: "robots", content: "noindex" },
      { name: "x-shop", content: params.shopId },
    ],
  }),
  component: ShopProfile,
});

function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function ShopProfile() {
  const { shopId } = Route.useParams();
  const shopSearch = Route.useSearch();
  const navigate = useNavigate({ from: "/customer/shops/$shopId" });
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const shopQuery = usePublicShop(shopId);
  const partsQuery = usePublicShopParts(shopId);
  const loc = useUserLocation();
  const inventoryQuery = shopSearch.q ?? "";
  const inventoryTab = shopSearch.tab ?? "all";
  const track = useTrackEvent();
  useEffect(() => {
    if (shopId) track({ eventType: "shop_view", shopId });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopId]);

  function goBack() {
    if (canGoBack) {
      router.history.back();
      return;
    }

    router.navigate({ to: "/customer" });
  }

  function updateInventorySearch(
    patch: Partial<z.infer<typeof shopSearchSchema>>,
  ) {
    navigate({
      search: (prev: z.infer<typeof shopSearchSchema>) => ({ ...prev, ...patch }),
      replace: true,
      resetScroll: false,
    });
  }

  const shop = shopQuery.data;
  const km = useMemo(() => {
    if (!loc.location || !shop || shop.latitude == null || shop.longitude == null) return null;
    return Math.round(haversine(loc.location, { lat: shop.latitude, lng: shop.longitude }) * 10) / 10;
  }, [loc.location, shop]);

  const normalizedInventoryQuery = inventoryQuery.trim().toLowerCase();
  const filteredParts = (partsQuery.data ?? []).filter((p) =>
    !normalizedInventoryQuery
      ? true
      : p.name.toLowerCase().includes(normalizedInventoryQuery),
  );

  const groupedByCategory = filteredParts.reduce<Record<string, typeof filteredParts>>((acc, p) => {
    (acc[p.category] = acc[p.category] || []).push(p);
    return acc;
  }, {});

  const openStatus = shop ? computeOpenStatus(shop.operating_hours as Record<string, { closed: boolean; open: string; close: string }>) : null;

  if (shopQuery.isLoading) return <div className="p-8 text-center text-sm text-muted-foreground">Loading...</div>;
  if (!shop) return <div className="p-8 text-center text-sm text-muted-foreground">Shop not found.</div>;

  const directionsHref = shop.latitude != null && shop.longitude != null
    ? `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`;

  return (
    <div className="flex flex-col pb-6">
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
        <div className="flex items-end gap-3">
          <div className="relative z-20 grid h-20 w-20 place-items-center overflow-hidden rounded-2xl border-4 border-background bg-card shadow-sm">
            {shop.logo_url ? (
              <SignedImage bucket="shop-logos" path={shop.logo_url} alt={shop.name} className="h-full w-full object-contain" />
            ) : (
              <div className="grid h-full w-full place-items-center bg-secondary text-muted-foreground">
                <Store className="h-6 w-6" />
              </div>
            )}
          </div>
        </div>
        <div className="mt-4">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold">{shop.name}</h1>
            {shop.is_verified && <CheckCircle2 className="h-4 w-4 text-primary" />}
          </div>
          {shop.description && <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{shop.description}</p>}
        </div>

        <section className="mt-5 border-y border-border py-4 text-[13px]">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="leading-relaxed">{shop.address}</p>
              {km != null && <p className="mt-1 text-[11px] font-semibold text-muted-foreground">{km} km away</p>}
            </div>
          </div>

          {(shop.phone || shop.viber_number) && (
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 pl-[26px]">
              {shop.phone && (
                <a href={`tel:${shop.phone}`} className="inline-flex min-h-8 items-center gap-1.5 text-[12px] font-bold text-primary">
                  <Phone className="h-3.5 w-3.5" /> {shop.phone}
                </a>
              )}
              {shop.viber_number && (
                <a
                  href={`viber://chat?number=${encodeURIComponent(shop.viber_number.replace(/^0/, "+63"))}`}
                  className="inline-flex min-h-8 items-center gap-1.5 text-[12px] font-bold text-primary"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Viber
                </a>
              )}
            </div>
          )}

          {openStatus && (
            <details className="mt-3 border-t border-border pt-3 text-[12px]">
              <summary className={openStatus.isOpen ? "cursor-pointer font-bold text-success" : "cursor-pointer font-bold text-destructive"}>
                {openStatus.isOpen ? "Open now" : "Closed"} · View hours
              </summary>
              <ul className="mt-3 space-y-1.5 text-muted-foreground">
                {DAYS.map((d) => {
                  const h = (shop.operating_hours as Record<DayKey, { closed: boolean; open: string; close: string }>)?.[d];
                  return (
                    <li key={d} className="flex justify-between gap-4">
                      <span>{DAY_LABELS[d]}</span>
                      <span>{!h || h.closed ? "Closed" : `${h.open}–${h.close}`}</span>
                    </li>
                  );
                })}
              </ul>
            </details>
          )}
        </section>

        <div className="mt-4 grid grid-cols-[1.35fr_1fr_1fr] gap-2">
          <Button asChild variant="default" className="min-h-11 rounded-lg gap-1.5">
            <a href={directionsHref} target="_blank" rel="noopener noreferrer" onClick={() => track({ eventType: "direction_click", shopId })}>
              <Navigation className="h-4 w-4" /> Directions
            </a>
          </Button>
          <Button asChild variant="outline" className="min-h-11 rounded-lg gap-1.5" disabled={!shop.phone}>
            <a href={shop.phone ? `tel:${shop.phone}` : "#"} onClick={() => shop.phone && track({ eventType: "call_click", shopId })}>
              <Phone className="h-4 w-4" /> Call
            </a>
          </Button>
          <Button asChild variant="outline" className="min-h-11 rounded-lg gap-1.5" disabled={!shop.viber_number}>
            <a
              href={shop.viber_number ? `viber://chat?number=${encodeURIComponent(shop.viber_number.replace(/^0/, "+63"))}` : "#"}
              onClick={() => shop.viber_number && track({ eventType: "viber_click", shopId })}
            >
              <MessageCircle className="h-4 w-4" /> Viber
            </a>
          </Button>
        </div>

        <div className="mt-7">
          <div className="mb-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">Shop inventory</p>
            <h2 className="mt-1 section-title">Available parts</h2>
          </div>

          <Tabs
            value={inventoryTab}
            onValueChange={(value) =>
              updateInventorySearch({
                tab: value === "all" ? undefined : (value as "cat"),
              })
            }
          >
            <TabsList className="grid h-auto w-full grid-cols-2 rounded-none border-b border-border bg-transparent p-0">
              <TabsTrigger
                value="all"
                className="rounded-none border-b-2 border-transparent px-2 py-2.5 text-[12px] font-bold data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none"
              >
                All parts
              </TabsTrigger>
              <TabsTrigger
                value="cat"
                className="rounded-none border-b-2 border-transparent px-2 py-2.5 text-[12px] font-bold data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none"
              >
                Categories
              </TabsTrigger>
            </TabsList>

            <div className="mt-3">
              <SearchBar
                value={inventoryQuery}
                onChange={(value) =>
                  updateInventorySearch({ q: value ? value : undefined })
                }
                placeholder="Search this shop..."
              />
            </div>

            <TabsContent value="all" className="mt-4">
              {partsQuery.isLoading ? (
                <div className="grid grid-cols-2 gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="aspect-[4/5] animate-pulse rounded-lg bg-muted" />
                  ))}
                </div>
              ) : filteredParts.length === 0 ? (
                <EmptyState title="This shop hasn't listed any parts yet." />
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {filteredParts.map((p) => (
                    <PartGridCard
                      key={p.id}
                      partId={p.id}
                      name={p.name}
                      price={p.price}
                      photoPath={p.photo_urls[0]}
                      quantity={p.quantity}
                      threshold={p.low_stock_threshold}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="cat" className="mt-5 space-y-6">
              {Object.entries(groupedByCategory).map(([cat, list]) => (
                <section key={cat}>
                  <div className="mb-3 flex items-end justify-between border-b border-border pb-2">
                    <h3 className="text-[14px] font-extrabold capitalize">{cat}</h3>
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {list.length} part{list.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {list.map((p) => (
                      <PartGridCard
                        key={p.id}
                        partId={p.id}
                        name={p.name}
                        price={p.price}
                        photoPath={p.photo_urls[0]}
                        quantity={p.quantity}
                        threshold={p.low_stock_threshold}
                      />
                    ))}
                  </div>
                </section>
              ))}
              {Object.keys(groupedByCategory).length === 0 && (
                <EmptyState title="No parts yet" />
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="mt-7 border-t border-border py-5 text-center">
          <Link to="/customer" className="text-[12px] font-semibold text-muted-foreground">Back to home</Link>
        </div>
      </div>
    </div>
  );
}

function computeOpenStatus(hours: Record<string, { closed: boolean; open: string; close: string }> | null | undefined) {
  if (!hours) return null;
  const now = new Date();
  const dayKey = (["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const)[now.getDay()];
  const today = hours[dayKey];
  if (!today || today.closed) return { isOpen: false };
  const [oH, oM] = today.open.split(":").map(Number);
  const [cH, cM] = today.close.split(":").map(Number);
  const cur = now.getHours() * 60 + now.getMinutes();
  return { isOpen: cur >= oH * 60 + oM && cur <= cH * 60 + cM };
}
