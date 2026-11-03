import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";

import { FeaturedBadge } from "@/components/FeaturedBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FEATURED_DURATION_DAYS,
  FEATURED_PRICE_PHP,
  useBoostPart,
  usePartFeatured,
} from "@/hooks/useFeatured";

export function ListingBoostCard({
  partId,
  shopId,
  stacked = false,
}: {
  partId: string;
  shopId: string | undefined;
  /** Always lay the price and button below the text, for a narrow column. */
  stacked?: boolean;
}) {
  const { data: featured } = usePartFeatured(partId);
  const boost = useBoostPart(shopId);

  const endDate = featured
    ? new Date(featured.ends_at).toLocaleDateString("en-PH", {
        dateStyle: "medium",
      })
    : null;

  return (
    <section className="rounded-card bg-surface-muted p-4 lg:bg-card lg:shadow-rest">
      <div className={cn(!stacked && "sm:flex sm:items-center sm:justify-between sm:gap-4")}>
        <div className="flex min-w-0 items-start gap-3">
          <Star className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-title text-foreground">
                {featured ? "Listing boosted" : "Boost this listing"}
              </h2>

              {featured && <FeaturedBadge />}
            </div>

            <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
              {featured
                ? `Featured in Customer search until ${endDate}.`
                : `Featured placement in Customer search for ${FEATURED_DURATION_DAYS} days.`}
            </p>
          </div>
        </div>

        {!featured && (
          <div
            className={cn(
              "mt-3 flex items-center justify-between gap-3 pl-8",
              !stacked && "sm:mt-0 sm:shrink-0 sm:justify-end sm:pl-0",
            )}
          >
            <div
              className={cn("flex items-baseline gap-1.5", !stacked && "sm:block sm:text-right")}
            >
              <span className="text-lg font-bold leading-none tabular-nums text-foreground">
                ₱{FEATURED_PRICE_PHP}
              </span>

              <span
                className={cn("text-[12px] text-muted-foreground", !stacked && "sm:mt-1 sm:block")}
              >
                {FEATURED_DURATION_DAYS}-day boost
              </span>
            </div>

            <Button
              type="button"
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
              className="gap-1.5"
            >
              {boost.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Star className="h-4 w-4" />
              )}
              Boost
            </Button>
          </div>
        )}
      </div>

      {!featured && (
        <p className="mt-2 pl-8 text-[12px] leading-relaxed text-muted-foreground">
          Demo only — no real payment will be collected.
        </p>
      )}
    </section>
  );
}
