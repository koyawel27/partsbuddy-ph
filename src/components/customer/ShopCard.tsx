import { Link } from "@tanstack/react-router";
import { CheckCircle2, Store } from "lucide-react";
import { PhotoTile } from "@/components/system/PhotoTile";
import { cn } from "@/lib/utils";
import { SHOW_VERIFIED_BADGE } from "@/lib/trust";
import { SignedImage } from "./SignedImage";
import { DistanceBadge } from "./DistanceBadge";

type Props = {
  shopId: string;
  name: string;
  logoUrl: string | null;
  distanceKm: number | null;
  partCount?: number;
  isVerified?: boolean;
  /** `row`: a list row, meant to sit inside a `GroupedListItem`. `tile`: a card for scrolling rows. */
  variant?: "row" | "tile";
  className?: string;
};

function ShopLogo({ name, logoUrl, size }: { name: string; logoUrl: string | null; size: string }) {
  return (
    <PhotoTile className={cn("grid place-items-center p-1", size)}>
      {logoUrl ? (
        <SignedImage
          bucket="shop-logos"
          path={logoUrl}
          alt={name}
          className="h-full w-full rounded-tag object-contain"
          fallback={<Store aria-hidden className="h-5 w-5 text-primary" />}
        />
      ) : (
        <Store aria-hidden className="h-5 w-5 text-primary" />
      )}
    </PhotoTile>
  );
}

export function ShopCard({
  shopId,
  name,
  logoUrl,
  distanceKm,
  partCount,
  isVerified,
  variant = "tile",
  className,
}: Props) {
  const showVerified = SHOW_VERIFIED_BADGE && isVerified;
  const parts =
    partCount != null ? `${partCount} part${partCount === 1 ? "" : "s"} available` : null;

  if (variant === "row") {
    return (
      <Link
        to="/customer/shops/$shopId"
        params={{ shopId }}
        className={cn(
          "group flex min-h-12 items-center gap-3 rounded-control transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <ShopLogo name={name} logoUrl={logoUrl} size="h-12 w-12" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1.5">
            <p className="line-clamp-2 min-w-0 break-words text-name">{name}</p>
            {showVerified && (
              <>
                <CheckCircle2 aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="sr-only">Verified shop</span>
              </>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <DistanceBadge km={distanceKm} />
            {parts && <span className="text-meta text-muted-foreground">{parts}</span>}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to="/customer/shops/$shopId"
      params={{ shopId }}
      className={cn(
        "group flex w-40 shrink-0 flex-col rounded-card bg-card p-3 shadow-rest transition-[background-color,box-shadow,transform] duration-(--duration-base) ease-standard hover:bg-hover motion-safe:active:scale-[0.99]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <ShopLogo name={name} logoUrl={logoUrl} size="h-12 w-12" />
        {showVerified && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
            <CheckCircle2 aria-hidden className="h-3.5 w-3.5" />
            Verified
          </span>
        )}
      </div>

      <div className="mt-3 min-w-0">
        <p className="line-clamp-2 min-h-[2.6em] break-words text-name-dense">{name}</p>
        <div className="mt-1.5">
          <DistanceBadge km={distanceKm} className="max-w-full" />
        </div>
        {parts && <p className="mt-1 text-meta-dense text-muted-foreground">{parts}</p>}
      </div>
    </Link>
  );
}
