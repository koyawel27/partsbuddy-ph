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
  condition?: string;
  price: number;
  photoPath?: string | null;
  shopName: string;
  distanceKm: number | null;
  isFeatured?: boolean;
};

/** Desktop product-grid card for Rider surfaces (Home, Search). */
export function PartProductCard({
  partId,
  name,
  brand,
  category,
  condition,
  price,
  photoPath,
  shopName,
  distanceKm,
  isFeatured,
}: Props) {
  return (
    <Link
      to="/customer/parts/$partId"
      params={{ partId }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] transition-[transform,border-color,box-shadow] hover:border-primary/30 hover:shadow-[var(--shadow-raised)] motion-safe:hover:-translate-y-0.5"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <SignedImage
          bucket="part-photos"
          path={photoPath}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-200 motion-safe:group-hover:scale-[1.025]"
        />

        {isFeatured && <FeaturedBadge className="absolute left-3 top-3" />}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="capitalize">
            {category}
          </Badge>

          {condition && (
            <Badge variant="outline" className="capitalize">
              {condition}
            </Badge>
          )}
        </div>

        <h3 className="mt-2.5 line-clamp-2 text-[15px] font-extrabold leading-snug">{name}</h3>

        <p className="mt-1 truncate text-[12px] text-muted-foreground">
          {brand ? `${brand} · ${shopName}` : shopName}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <span className="text-lg font-extrabold tabular-nums text-primary">
            {formatPeso(price)}
          </span>

          <DistanceBadge km={distanceKm} />
        </div>
      </div>
    </Link>
  );
}
