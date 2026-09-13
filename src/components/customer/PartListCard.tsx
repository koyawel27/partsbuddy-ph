import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { formatPeso } from "@/lib/validation";
import { SignedImage } from "./SignedImage";
import { DistanceBadge } from "./DistanceBadge";
import { FeaturedBadge } from "@/components/FeaturedBadge";

type Props = {
  partId: string;
  name: string;
  brand?: string | null;
  category: string;
  price: number;
  photoPath?: string | null;
  shopName: string;
  distanceKm: number | null;
  condition?: string;
  isFeatured?: boolean;
};

export function PartListCard({ partId, name, brand, category, price, photoPath, shopName, distanceKm, condition, isFeatured }: Props) {
  return (
    <Link
      to="/customer/parts/$partId"
      params={{ partId }}
      className="group flex min-h-[116px] gap-3 bg-card py-3 transition-colors hover:bg-surface-muted/40 active:bg-primary-soft/40"
    >
      <div className="relative h-[92px] w-[92px] shrink-0 overflow-hidden rounded-lg bg-surface-muted">
        <SignedImage
          bucket="part-photos"
          path={photoPath}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-200 motion-safe:group-hover:scale-[1.025]"
          fallbackClassName="h-full w-full"
        />
        {isFeatured && <FeaturedBadge className="absolute left-1 top-1" />}
      </div>

      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <div>
          <h3 className="line-clamp-2 text-[14px] font-extrabold leading-[1.25] tracking-[-0.01em]">{name}</h3>
          <p className="mt-1 truncate text-[11px] font-medium text-muted-foreground">
            {brand ? `${brand} · ${shopName}` : shopName}
          </p>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1">
          <Badge variant="secondary" className="rounded-md px-1.5 py-0 text-[9px] font-semibold capitalize">
            {category}
          </Badge>
          {condition && (
            <Badge variant="outline" className="rounded-md px-1.5 py-0 text-[9px] font-semibold capitalize">
              {condition}
            </Badge>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1 pt-2">
          <span className="text-[16px] font-extrabold leading-none tabular-nums text-primary">{formatPeso(price)}</span>
          <DistanceBadge km={distanceKm} />
        </div>
      </div>
    </Link>
  );
}
