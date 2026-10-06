import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";

import { FeaturedBadge } from "@/components/FeaturedBadge";
import { Button } from "@/components/ui/button";
import {
  FEATURED_DURATION_DAYS,
  FEATURED_PRICE_PHP,
  useBoostPart,
  usePartFeatured,
} from "@/hooks/useFeatured";

export function ListingBoostCard({
  partId,
  shopId,
}: {
  partId: string;
  shopId: string | undefined;
}) {
  const { data: featured } = usePartFeatured(partId);
  const boost = useBoostPart(shopId);

  const endDate = featured
    ? new Date(featured.ends_at).toLocaleDateString("en-PH", {
        dateStyle: "medium",
      })
    : null;

  return (
    <section className="rounded-card bg-surface-muted px-3 py-3 sm:px-4 sm:py-3.5">
      <div className="sm:flex sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
          <div className="grid h-8 w-8 shrink-0 place-items-center text-muted-foreground sm:h-9 sm:w-9">
            <Star className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[13px] font-bold text-foreground sm:text-sm">
                {featured ? "Listing boosted" : "Boost this listing"}
              </h2>

              {featured && <FeaturedBadge />}
            </div>

            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
              {featured
                ? `Featured in Rider search until ${endDate}.`
                : `Featured placement in Rider search for ${FEATURED_DURATION_DAYS} days.`}
            </p>
          </div>
        </div>

        {!featured && (
          <div className="mt-2.5 flex items-center justify-between gap-3 pl-[42px] sm:mt-0 sm:shrink-0 sm:justify-end sm:pl-0">
            <div className="flex items-baseline gap-1 sm:block sm:text-right">
              <span className="text-lg font-black leading-none text-foreground">
                ₱{FEATURED_PRICE_PHP}
              </span>

              <span className="text-[10px] text-muted-foreground sm:mt-1 sm:block">
                {FEATURED_DURATION_DAYS}-day boost
              </span>
            </div>

            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={boost.isPending}
              onClick={async () => {
                try {
                  await boost.mutateAsync(partId);
                  toast.success("Listing boosted!");
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Failed to boost listing");
                }
              }}
              className="h-8 gap-1.5 rounded-lg px-3 text-xs sm:h-9 sm:px-4"
            >
              {boost.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Star className="h-3.5 w-3.5" />
              )}
              Boost
            </Button>
          </div>
        )}
      </div>

      {!featured && (
        <p className="mt-1.5 pl-[42px] text-[9px] leading-relaxed text-muted-foreground sm:mt-1 sm:text-[10px]">
          Demo only — no real payment will be collected.
        </p>
      )}
    </section>
  );
}
