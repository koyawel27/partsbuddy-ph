import { Link } from "@tanstack/react-router";
import { formatPeso } from "@/lib/validation";
import { SignedImage } from "./SignedImage";
import { StockBadge } from "./DistanceBadge";

export function PartGridCard({
  partId, name, price, photoPath, quantity, threshold,
}: { partId: string; name: string; price: number; photoPath?: string | null; quantity: number; threshold: number }) {
  return (
    <Link
      to="/customer/parts/$partId"
      params={{ partId }}
      className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-transform active:scale-[0.99]"
    >
      <div className="aspect-square w-full overflow-hidden bg-muted">
        <SignedImage bucket="part-photos" path={photoPath} alt={name} className="h-full w-full object-cover" />
      </div>
      <div className="p-2.5">
        <h3 className="line-clamp-2 text-xs font-semibold leading-tight">{name}</h3>
        <div className="mt-1 flex items-center justify-between gap-1">
          <span className="text-sm font-bold text-primary tabular-nums">{formatPeso(price)}</span>
          <StockBadge quantity={quantity} threshold={threshold} />
        </div>
      </div>
    </Link>
  );
}
