import { createFileRoute } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { ShopCard } from "@/components/customer/ShopCard";
import { EmptyState } from "@/components/EmptyState";
import { useFavorites } from "@/hooks/useFavorites";
import { useUserLocation } from "@/hooks/useUserLocation";

export const Route = createFileRoute("/_authenticated/customer/favorites")({
  head: () => ({
    meta: [
      { title: "Saved Shops — PartsPH" },
      { name: "description", content: "Your saved motorcycle parts shops." },
      { property: "og:title", content: "Saved Shops — PartsPH" },
      { property: "og:description", content: "Your saved motorcycle parts shops." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FavoritesPage,
});

function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function FavoritesPage() {
  const { data, isLoading } = useFavorites();
  const loc = useUserLocation();

  return (
    <div className="flex flex-col">
      <header className="border-b border-border bg-card px-4 py-4">
        <h1 className="text-xl font-bold">Saved shops</h1>
      </header>
      <div className="p-4">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-8 w-8" />}
            title="No saved shops yet"
            description="Tap the heart on any shop to save it here."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {data.map((f) => {
              const km =
                loc.location && f.shops.latitude != null && f.shops.longitude != null
                  ? Math.round(haversine(loc.location, { lat: f.shops.latitude, lng: f.shops.longitude }) * 10) / 10
                  : null;
              return (
                <ShopCard
                  key={f.id}
                  shopId={f.shops.id}
                  name={f.shops.name}
                  logoUrl={f.shops.logo_url}
                  distanceKm={km}
                  isVerified={f.shops.is_verified}
                  variant="row"
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
