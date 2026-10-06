import { Link } from "@tanstack/react-router";
import { CheckCircle2, Store } from "lucide-react";
import { SignedImage } from "./SignedImage";
import { DistanceBadge } from "./DistanceBadge";
import { SHOW_VERIFIED_BADGE } from "@/lib/trust";

type Props = {
  shopId: string;
  name: string;
  logoUrl: string | null;
  distanceKm: number | null;
  partCount?: number;
  isVerified?: boolean;
  variant?: "row" | "tile";
};

export function ShopCard({
  shopId,
  name,
  logoUrl,
  distanceKm,
  partCount,
  isVerified,
  variant = "tile",
}: Props) {
  const showVerified = SHOW_VERIFIED_BADGE && isVerified;
  if (variant === "row") {
    return (
      <Link
        to="/customer/shops/$shopId"
        params={{ shopId }}
        className="group flex min-h-[76px] items-center gap-3 border-b border-border bg-card px-1 py-3 transition-colors hover:bg-surface-muted/40 active:bg-primary-soft/40"
      >
        <div className="grid h-[52px] w-[52px] shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-card p-1">
          {logoUrl ? (
            <SignedImage
              bucket="shop-logos"
              path={logoUrl}
              alt={name}
              className="h-full w-full rounded-lg object-contain"
            />
          ) : (
            <div className="grid h-full w-full place-items-center rounded-lg bg-primary-soft text-primary">
              <Store className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1.5">
            <p className="line-clamp-2 text-[14px] font-bold leading-snug">{name}</p>
            {showVerified && (
              <>
                <CheckCircle2 aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="sr-only">Verified shop</span>
              </>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DistanceBadge km={distanceKm} />
            {partCount != null && (
              <span className="text-[11px] font-medium text-muted-foreground">
                {partCount} part{partCount === 1 ? "" : "s"} available
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to="/customer/shops/$shopId"
      params={{ shopId }}
      className="group flex w-40 shrink-0 flex-col rounded-xl border border-border bg-card p-3 shadow-[var(--shadow-card)] transition-[transform,border-color,box-shadow] duration-150 hover:border-primary/30 hover:shadow-[var(--shadow-raised)] motion-safe:hover:-translate-y-0.5 active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl border border-border bg-card p-1">
          {logoUrl ? (
            <SignedImage
              bucket="shop-logos"
              path={logoUrl}
              alt={name}
              className="h-full w-full rounded-lg object-contain"
            />
          ) : (
            <div className="grid h-full w-full place-items-center rounded-lg bg-primary-soft text-primary">
              <Store className="h-5 w-5" />
            </div>
          )}
        </div>
        {showVerified && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary">
            <CheckCircle2 aria-hidden className="h-3.5 w-3.5" />
            Verified
          </span>
        )}
      </div>

      <div className="mt-3 min-w-0">
        <p className="line-clamp-2 min-h-[35px] text-[14px] font-extrabold leading-[1.25]">
          {name}
        </p>
        <div className="mt-2">
          <DistanceBadge km={distanceKm} className="max-w-full" />
        </div>
        {partCount != null && (
          <p className="mt-1.5 text-[11px] font-medium text-muted-foreground">
            {partCount} part{partCount === 1 ? "" : "s"} available
          </p>
        )}
      </div>
    </Link>
  );
}
