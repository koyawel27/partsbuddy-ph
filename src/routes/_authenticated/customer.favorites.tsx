import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, CheckCircle2, Search, Store } from "lucide-react";
import { toast } from "sonner";
import { ShopCard } from "@/components/customer/ShopCard";
import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { DistanceBadge } from "@/components/customer/DistanceBadge";
import { SignedImage } from "@/components/customer/SignedImage";
import { EmptyState } from "@/components/EmptyState";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import { PhotoTile } from "@/components/system/PhotoTile";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFavorites, useToggleFavorite, type FavoriteShop } from "@/hooks/useFavorites";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useUserLocation } from "@/hooks/useUserLocation";
import { SHOW_VERIFIED_BADGE } from "@/lib/trust";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/customer/favorites")({
  head: () => ({
    meta: [
      { title: "Saved Shops — Meron" },
      { name: "description", content: "Your saved motorcycle parts shops." },
      { property: "og:title", content: "Saved Shops — Meron" },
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
  // One responsive tree: the other layout is never mounted.
  const isDesktop = useIsDesktop();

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
    <div className={cn("flex flex-col pb-6", isDesktop && "rider-desktop-container pb-12 pt-8")}>
      <header className="pt-safe">
        <div
          className={cn(
            "flex items-start justify-between gap-3",
            !isDesktop && "px-4 pt-4 md:px-6",
          )}
        >
          <div className="min-w-0">
            <h1 className="text-title">Saved shops</h1>

            <p className="mt-1 text-meta text-muted-foreground">
              Keep useful motorcycle parts shops close at hand.
            </p>

            {data && data.length > 0 && (
              <p className="mt-1 text-meta font-semibold text-foreground">{data.length} saved</p>
            )}
          </div>

          {!isDesktop && <CustomerNotificationButton />}
        </div>
      </header>

      <div className={cn(isDesktop ? "mt-6" : "px-4 py-4 md:px-6")}>
        {isLoading ? (
          isDesktop ? (
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3" aria-hidden>
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-[92px] rounded-card" />
              ))}
            </div>
          ) : (
            <div className="space-y-3" aria-hidden>
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-[76px] rounded-card" />
              ))}
            </div>
          )
        ) : !data || data.length === 0 ? (
          <EmptyState
            illustration
            icon={<Bookmark />}
            title="No saved shops yet"
            description="Save shops you want to compare, revisit, or check for new motorcycle parts later."
            action={
              <Button asChild size="lg">
                <Link
                  to="/customer/search"
                  search={{ q: "", view: "list", radius: 25, sort: "nearest" }}
                >
                  <Search />
                  Find parts
                </Link>
              </Button>
            }
          />
        ) : isDesktop ? (
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
            {data.map((f) => {
              const removePending =
                toggleFavorite.isPending && toggleFavorite.variables?.shopId === f.shops.id;

              return (
                <SavedShopCard
                  key={f.id}
                  favorite={f}
                  distanceKm={distanceTo(f, loc.location)}
                  removePending={removePending}
                  removeDisabled={toggleFavorite.isPending}
                  onRemove={() => removeSavedShop(f)}
                />
              );
            })}
          </div>
        ) : (
          <GroupedList>
            {data.map((f) => {
              const removePending =
                toggleFavorite.isPending && toggleFavorite.variables?.shopId === f.shops.id;

              return (
                <GroupedListItem key={f.id} inset={60} className="py-2">
                  <div className="flex items-center gap-1">
                    <ShopCard
                      shopId={f.shops.id}
                      name={f.shops.name}
                      logoUrl={f.shops.logo_url}
                      distanceKm={distanceTo(f, loc.location)}
                      isVerified={f.shops.is_verified}
                      variant="row"
                      className="min-w-0 flex-1"
                    />

                    <RemoveButton
                      name={f.shops.name}
                      pending={removePending}
                      disabled={toggleFavorite.isPending}
                      onRemove={() => removeSavedShop(f)}
                    />
                  </div>
                </GroupedListItem>
              );
            })}
          </GroupedList>
        )}
      </div>
    </div>
  );
}

function distanceTo(favorite: FavoriteShop, location: { lat: number; lng: number } | null) {
  if (!location || favorite.shops.latitude == null || favorite.shops.longitude == null) {
    return null;
  }

  return (
    Math.round(
      haversine(location, { lat: favorite.shops.latitude, lng: favorite.shops.longitude }) * 10,
    ) / 10
  );
}

/** Filled bookmark: the shop is saved, and tapping removes it (Undo is offered by the caller). */
function RemoveButton({
  name,
  pending,
  disabled,
  onRemove,
  className,
}: {
  name: string;
  pending: boolean;
  disabled: boolean;
  onRemove: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={`Remove ${name} from saved shops`}
      aria-busy={pending || undefined}
      disabled={disabled}
      onClick={onRemove}
      className={`grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full text-primary transition-colors duration-(--duration-quick) hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${className ?? ""}`}
    >
      <Bookmark className="h-5 w-5 fill-current" />
    </button>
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
    <div className="relative h-full rounded-card bg-card shadow-rest transition-[box-shadow] duration-(--duration-base) hover:shadow-raised">
      <Link
        to="/customer/shops/$shopId"
        params={{ shopId: favorite.shops.id }}
        className="flex h-full items-center gap-3 rounded-card p-4 pr-16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <PhotoTile className="grid h-14 w-14 shrink-0 place-items-center p-1">
          {favorite.shops.logo_url ? (
            <SignedImage
              bucket="shop-logos"
              path={favorite.shops.logo_url}
              alt={favorite.shops.name}
              className="h-full w-full rounded-tag object-contain"
              fallback={<Store aria-hidden className="h-5 w-5 text-primary" />}
            />
          ) : (
            <Store aria-hidden className="h-5 w-5 text-primary" />
          )}
        </PhotoTile>

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1.5">
            <h3 className="line-clamp-2 min-w-0 break-words text-name">{favorite.shops.name}</h3>

            {SHOW_VERIFIED_BADGE && favorite.shops.is_verified && (
              <>
                <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="sr-only">Verified shop</span>
              </>
            )}
          </div>

          <div className="mt-1">
            <DistanceBadge km={distanceKm} />
          </div>
        </div>
      </Link>

      <RemoveButton
        name={favorite.shops.name}
        pending={removePending}
        disabled={removeDisabled}
        onRemove={onRemove}
        className="absolute right-3 top-1/2 -translate-y-1/2"
      />
    </div>
  );
}
