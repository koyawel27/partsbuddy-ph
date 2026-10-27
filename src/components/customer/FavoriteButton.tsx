import { Bookmark } from "lucide-react";
import { useFavoriteIds, useToggleFavorite } from "@/hooks/useFavorites";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useTrackEvent } from "@/hooks/useTrackEvent";

/**
 * Save or unsave a shop. Saved means shops. The button is 44px, tonal when off and a filled
 * coral bookmark when on (coral-strong, 4.0:1 on white), so the state is not conveyed by colour
 * alone: the icon fills as well. Saving is the one affectionate action in the app, so it takes
 * the brand's warm accent. It is not a status.
 */
export function FavoriteButton({ shopId, className }: { shopId: string; className?: string }) {
  const ids = useFavoriteIds();
  const isFav = ids.has(shopId);
  const toggle = useToggleFavorite();
  const track = useTrackEvent();
  const isOwnPending = toggle.isPending && toggle.variables?.shopId === shopId;
  const displayedIsFav = isOwnPending ? !toggle.variables.isFav : isFav;

  return (
    <button
      type="button"
      aria-label={displayedIsFav ? "Remove from favorites" : "Save shop"}
      aria-pressed={displayedIsFav}
      aria-busy={isOwnPending || undefined}
      disabled={isOwnPending}
      className={cn(
        "grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-card text-foreground shadow-rest transition-[background-color,color,transform] duration-(--duration-quick) ease-standard hover:bg-hover disabled:cursor-not-allowed disabled:opacity-70 motion-safe:active:scale-95",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        displayedIsFav && "text-brand-coral-strong",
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
      <Bookmark className={cn("h-5 w-5", displayedIsFav && "fill-current")} />
    </button>
  );
}
