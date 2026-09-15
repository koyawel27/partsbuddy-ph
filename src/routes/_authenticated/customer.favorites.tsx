import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Search } from "lucide-react";
import { toast } from "sonner";
import { ShopCard } from "@/components/customer/ShopCard";
import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { Button } from "@/components/ui/button";
import {
  useFavorites,
  useToggleFavorite,
  type FavoriteShop,
} from "@/hooks/useFavorites";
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
  const toggleFavorite = useToggleFavorite();

  function removeSavedShop(favorite: FavoriteShop) {
    if (toggleFavorite.isPending) return;

    toggleFavorite.mutate(
      { shopId: favorite.shop_id, isFav: true },
      {
        onSuccess: () => {
          toast.success("Removed from saved", {
            action: {
              label: "Undo",
              onClick: () => {
                toggleFavorite.mutate(
                  {
                    shopId: favorite.shop_id,
                    isFav: false,
                    optimisticFavorite: favorite,
                  },
                  {
                    onSuccess: () => toast.success("Shop restored"),
                    onError: (err) =>
                      toast.error(
                        err instanceof Error ? err.message : "Couldn't restore shop",
                      ),
                  },
                );
              },
            },
          });
        },
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Couldn't remove shop"),
      },
    );
  }

  return (
    <div className="flex flex-col pb-6">
      <header className="border-b border-border bg-card px-4 pb-4 pt-5">
        <div className="flex items-start justify-between gap-3">
          <p className="pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">Your shortlist</p>
          <CustomerNotificationButton />
        </div>
        <div className="mt-1 flex items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">Saved shops</h1>
            <p className="mt-1 text-[12px] text-muted-foreground">
              Keep useful motorcycle parts shops close at hand.
            </p>
          </div>
          {data && data.length > 0 && (
            <span className="shrink-0 text-[11px] font-bold text-muted-foreground">
              {data.length} saved
            </span>
          )}
        </div>
      </header>

      <div className="px-4 py-4">
        {isLoading ? (
          <div className="border-y border-border">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-[76px] animate-pulse border-b border-border bg-muted/60 last:border-b-0"
              />
            ))}
          </div>
        ) : !data || data.length === 0 ? (
          <div className="flex min-h-[340px] flex-col items-center justify-center px-5 text-center">
            <div className="relative grid h-20 w-20 place-items-center">
              <span aria-hidden className="absolute inset-0 rounded-full border border-primary/15" />
              <span aria-hidden className="absolute inset-3 rounded-full bg-primary-soft" />
              <Heart className="relative h-7 w-7 text-primary" />
            </div>
            <h2 className="mt-5 text-[18px] font-extrabold">No saved shops yet</h2>
            <p className="mt-2 max-w-[290px] text-[13px] leading-relaxed text-muted-foreground">
              Save shops you want to compare, revisit, or check for new motorcycle parts later.
            </p>
            <Button asChild className="mt-5 min-h-11 rounded-lg px-5">
              <Link
                to="/customer/search"
                search={{ q: "", view: "list", radius: 25, sort: "nearest" }}
              >
                <Search className="h-4 w-4" />
                Find parts
              </Link>
            </Button>
          </div>
        ) : (
          <div className="border-t border-border">
            {data.map((f) => {
              const km =
                loc.location && f.shops.latitude != null && f.shops.longitude != null
                  ? Math.round(haversine(loc.location, { lat: f.shops.latitude, lng: f.shops.longitude }) * 10) / 10
                  : null;
              const removePending =
                toggleFavorite.isPending &&
                toggleFavorite.variables?.shopId === f.shops.id;

              return (
                <div key={f.id} className="relative [&>a]:pr-14">
                  <ShopCard
                    shopId={f.shops.id}
                    name={f.shops.name}
                    logoUrl={f.shops.logo_url}
                    distanceKm={km}
                    isVerified={f.shops.is_verified}
                    variant="row"
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${f.shops.name} from saved shops`}
                    aria-busy={removePending || undefined}
                    disabled={toggleFavorite.isPending}
                    onClick={() => removeSavedShop(f)}
                    className="absolute right-1 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-destructive/20 bg-card text-destructive transition-colors hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Heart className="h-5 w-5 fill-current" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
