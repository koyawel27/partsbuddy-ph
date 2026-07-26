import { Heart } from "lucide-react";
import { useFavoriteIds, useToggleFavorite } from "@/hooks/useFavorites";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useTrackEvent } from "@/hooks/useTrackEvent";

export function FavoriteButton({ shopId, className }: { shopId: string; className?: string }) {
  const ids = useFavoriteIds();
  const isFav = ids.has(shopId);
  const toggle = useToggleFavorite();
  const track = useTrackEvent();
  return (
    <button
      type="button"
      aria-label={isFav ? "Remove from favorites" : "Save shop"}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full border border-border bg-card transition-colors",
        isFav && "border-destructive/40 text-destructive",
        className,
      )}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        toggle.mutate(
          { shopId, isFav },
          {
            onSuccess: () => {
              toast.success(isFav ? "Removed from saved" : "Shop saved");
              if (!isFav) track({ eventType: "favorite_added", shopId });
            },
            onError: (err) => toast.error(err instanceof Error ? err.message : "Failed"),
          },
        );
      }}
    >
      <Heart className={cn("h-5 w-5", isFav && "fill-current")} />
    </button>
  );
}
