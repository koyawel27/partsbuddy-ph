import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Heart, Search, Store } from "lucide-react";
import { toast } from "sonner";
import { ShopCard } from "@/components/customer/ShopCard";
import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { DistanceBadge } from "@/components/customer/DistanceBadge";
import { SignedImage } from "@/components/customer/SignedImage";
import { Button } from "@/components/ui/button";
import { useFavorites, useToggleFavorite, type FavoriteShop } from "@/hooks/useFavorites";
import { useUserLocation } from "@/hooks/useUserLocation";
import { SHOW_VERIFIED_BADGE } from "@/lib/trust";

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
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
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
                      toast.error(err instanceof Error ? err.message : "Couldn't restore shop"),
                  },
                );
              },
            },
          });
        },
        onError: (err) => toast.error(err instanceof Error ? err.message : "Couldn't remove shop"),
      },
    );
  }

  return (
    <div className="flex flex-col pb-6 lg:pb-12">
      <header className="border-b border-border bg-card px-4 pb-4 pt-5 md:px-6 lg:px-8">
        <div className="flex items-start justify-between gap-3">
          <p className="pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
            Your shortlist
          </p>

          <div className="lg:hidden">
            <CustomerNotificationButton />
          </div>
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

      <div className="px-4 py-4 md:px-6 md:py-6 lg:px-8 lg:py-8">
        {isLoading ? (
          <>
            <div className="border-y border-border lg:hidden">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[76px] animate-pulse border-b border-border bg-muted/60 last:border-b-0"
                />
              ))}
            </div>

            <div className="hidden gap-4 lg:grid lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-[188px] animate-pulse rounded-2xl bg-muted" />
              ))}
            </div>
          </>
        ) : !data || data.length === 0 ? (
          <div className="flex min-h-[340px] flex-col items-center justify-center px-5 text-center">
            <div className="relative grid h-20 w-20 place-items-center">
              <span
                aria-hidden
                className="absolute inset-0 rounded-full border border-primary/15"
              />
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
          <>
            {/* Mobile: existing row list, unchanged */}
            <div className="border-t border-border lg:hidden">
              {data.map((f) => {
                const km =
                  loc.location && f.shops.latitude != null && f.shops.longitude != null
                    ? Math.round(
                        haversine(loc.location, { lat: f.shops.latitude, lng: f.shops.longitude }) *
                          10,
                      ) / 10
                    : null;
                const removePending =
                  toggleFavorite.isPending && toggleFavorite.variables?.shopId === f.shops.id;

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

            {/* Desktop: card grid */}
            <div className="hidden gap-4 lg:grid lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {data.map((f) => {
                const km =
                  loc.location && f.shops.latitude != null && f.shops.longitude != null
                    ? Math.round(
                        haversine(loc.location, { lat: f.shops.latitude, lng: f.shops.longitude }) *
                          10,
                      ) / 10
                    : null;
                const removePending =
                  toggleFavorite.isPending && toggleFavorite.variables?.shopId === f.shops.id;

                return (
                  <SavedShopCard
                    key={f.id}
                    favorite={f}
                    distanceKm={km}
                    removePending={removePending}
                    removeDisabled={toggleFavorite.isPending}
                    onRemove={() => removeSavedShop(f)}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SavedShopCard({
  favorite,
  distanceKm,
  removePending,
  removeDisabled,
  onRemove,
}: {
  favorite: FavoriteShop;
  distanceKm: number | null;
  removePending: boolean;
  removeDisabled: boolean;
  onRemove: () => void;
}) {
  return (
    <div className="relative h-full rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] transition-[transform,border-color,box-shadow] hover:border-primary/30 hover:shadow-[var(--shadow-raised)] motion-safe:hover:-translate-y-0.5">
      <Link
        to="/customer/shops/$shopId"
        params={{ shopId: favorite.shops.id }}
        className="flex h-full flex-col rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-card p-1">
          {favorite.shops.logo_url ? (
            <SignedImage
              bucket="shop-logos"
              path={favorite.shops.logo_url}
              alt={favorite.shops.name}
              className="h-full w-full rounded-lg object-contain"
            />
          ) : (
            <div className="grid h-full w-full place-items-center rounded-lg bg-primary-soft text-primary">
              <Store className="h-5 w-5" />
            </div>
          )}
        </div>

        <div className="mt-3 flex items-start gap-1.5">
          <h3 className="line-clamp-2 text-[15px] font-extrabold leading-snug">
            {favorite.shops.name}
          </h3>

          {SHOW_VERIFIED_BADGE && favorite.shops.is_verified && (
            <>
              <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="sr-only">Verified shop</span>
            </>
          )}
        </div>

        <div className="mt-auto pt-3">
          <DistanceBadge km={distanceKm} />
        </div>
      </Link>

      <button
        type="button"
        aria-label={`Remove ${favorite.shops.name} from saved shops`}
        aria-busy={removePending || undefined}
        disabled={removeDisabled}
        onClick={onRemove}
        className="absolute right-2.5 top-2.5 z-10 grid h-10 w-10 place-items-center rounded-full border border-destructive/20 bg-card text-destructive transition-colors hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Heart className="h-5 w-5 fill-current" />
      </button>
    </div>
  );
}
