import { createFileRoute } from "@tanstack/react-router";
import { MapView, type MapPin as MapPinType } from "@/components/customer/MapView";
import { useUserLocation } from "@/hooks/useUserLocation";
import { useSearchParts } from "@/hooks/useSearchParts";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/customer/map")({
  head: () => ({
    meta: [
      { title: "Map — PartsPH" },
      { name: "description", content: "Browse motorcycle parts shops on the map." },
      { property: "og:title", content: "Map — PartsPH" },
      { property: "og:description", content: "Browse motorcycle parts shops on the map." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const loc = useUserLocation();
  const query = useSearchParts({
    lat: loc.location?.lat ?? null,
    lng: loc.location?.lng ?? null,
    radiusKm: 50,
    sortBy: loc.hasLocation ? "nearest" : "newest",
    pageSize: 100,
  });
  const rows = query.data?.pages.flat() ?? [];
  const pins: MapPinType[] = (() => {
    const map = new Map<string, MapPinType>();
    for (const r of rows) {
      if (r.shop_latitude == null || r.shop_longitude == null) continue;
      const existing = map.get(r.shop_id);
      if (existing) existing.partCount += 1;
      else
        map.set(r.shop_id, {
          shopId: r.shop_id,
          name: r.shop_name,
          lat: r.shop_latitude,
          lng: r.shop_longitude,
          distanceKm: r.distance_km,
          partCount: 1,
        });
    }
    return Array.from(map.values());
  })();

  return (
    <div className="relative h-[calc(100vh-3.5rem)] w-full">
      <MapView pins={pins} userLocation={loc.location} />
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2">
        <Button asChild variant="secondary" size="sm" className="pointer-events-auto shadow-lg">
          <Link to="/customer/search" search={{ q: "", view: "list", radius: 25, sort: "nearest" }}>Back to list</Link>
        </Button>
      </div>
    </div>
  );
}
