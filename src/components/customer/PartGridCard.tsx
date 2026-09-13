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
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-[transform,border-color,box-shadow] duration-150 hover:border-primary/25 hover:shadow-[var(--shadow-card)] motion-safe:hover:-translate-y-0.5 active:scale-[0.99]"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
        <SignedImage
          bucket="part-photos"
          path={photoPath}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-200 motion-safe:group-hover:scale-[1.025]"
        />
      </div>
      <div className="flex min-h-[84px] flex-col p-2.5">
        <h3 className="line-clamp-2 text-[12px] font-extrabold leading-[1.25]">{name}</h3>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-1.5 gap-y-1 pt-2">
          <span className="text-[14px] font-extrabold leading-none tabular-nums text-primary">{formatPeso(price)}</span>
          <StockBadge quantity={quantity} threshold={threshold} />
        </div>
      </div>
    </Link>
  );
}
