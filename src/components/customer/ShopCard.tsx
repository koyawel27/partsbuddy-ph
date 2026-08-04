import { Link } from "@tanstack/react-router";
import { CheckCircle2, Store } from "lucide-react";
import { SignedImage } from "./SignedImage";
import { DistanceBadge } from "./DistanceBadge";

type Props = {
  shopId: string;
  name: string;
  logoUrl: string | null;
  distanceKm: number | null;
  partCount?: number;
  isVerified?: boolean;
  variant?: "row" | "tile";
};

export function ShopCard({ shopId, name, logoUrl, distanceKm, partCount, isVerified, variant = "tile" }: Props) {
  if (variant === "row") {
    return (
      <Link
        to="/customer/shops/$shopId"
        params={{ shopId }}
        className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-sm active:scale-[0.99]"
      >
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full">
          {logoUrl ? <SignedImage bucket="shop-logos" path={logoUrl} alt={name} className="h-12 w-12 object-cover" /> : <div className="grid h-full w-full place-items-center bg-secondary text-muted-foreground"><Store className="h-5 w-5" /></div>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <p className="truncate text-sm font-semibold">{name}</p>
            {isVerified && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <DistanceBadge km={distanceKm} />
            {partCount != null && <span className="text-[11px] text-muted-foreground">{partCount} part{partCount === 1 ? "" : "s"}</span>}
          </div>
        </div>
      </Link>
    );
  }
  return (
    <Link
      to="/customer/shops/$shopId"
      params={{ shopId }}
      className="surface-card flex w-40 shrink-0 flex-col gap-2 p-3 transition-transform hover:border-primary/40 active:scale-[0.98]"
    >
      <div className="h-12 w-12 overflow-hidden rounded-full">
        {logoUrl ? <SignedImage bucket="shop-logos" path={logoUrl} alt={name} className="h-12 w-12 object-cover" /> : <div className="grid h-full w-full place-items-center bg-secondary text-muted-foreground"><Store className="h-5 w-5" /></div>}
      </div>
      <div className="min-w-0">
        <div className="flex items-start gap-1">
          <p className="line-clamp-2 text-sm font-bold leading-snug">{name}</p>
          {isVerified && <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />}
        </div>
        <div className="mt-1.5 flex flex-col items-start gap-1">
          <DistanceBadge km={distanceKm} className="max-w-full" />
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
