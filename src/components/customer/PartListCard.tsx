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
      className="surface-card flex gap-3 p-3 transition-transform active:scale-[0.99]"
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg">
        <SignedImage bucket="part-photos" path={photoPath} alt={name} className="h-20 w-20 object-cover" fallbackClassName="h-20 w-20" />
        {isFeatured && <FeaturedBadge className="absolute left-1 top-1" />}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug">{name}</h3>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
          {brand ? `${brand} · ${shopName}` : shopName}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1">
          <Badge variant="secondary" className="rounded-full text-[10px] capitalize">{category}</Badge>
          {condition && <Badge variant="outline" className="rounded-full text-[10px] capitalize">{condition}</Badge>}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="text-[15px] font-bold tabular-nums text-primary">{formatPeso(price)}</span>
          <DistanceBadge km={distanceKm} />
        </div>
      </div>
    </Link>
  );
}
