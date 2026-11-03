import { Link } from "@tanstack/react-router";
import { Store, Wrench } from "lucide-react";
import { FeaturedBadge } from "@/components/FeaturedBadge";
import { AnswerLine } from "@/components/system/AnswerLine";
import { CategoryIcon, type PartCategory } from "@/components/system/CategoryIcon";
import { PhotoTile } from "@/components/system/PhotoTile";
import { cn } from "@/lib/utils";
import { CATEGORIES, formatPeso } from "@/lib/validation";
import { SignedImage } from "./SignedImage";

type Props = {
  partId: string;
  name: string;
  price: number;
  category: string;
  condition?: string;
  brand?: string | null;
  photoPath?: string | null;
  /** Models the part fits. Search rows carry them; shop inventory rows do too. */
  compatibleModels?: string[];
  quantity?: number;
  /** Only when the shop's own threshold is known; search results do not return it. */
  lowStockThreshold?: number;
  shopName?: string;
  /** `undefined` leaves distance off the line; `null` reads "Distance unavailable". */
  distanceKm?: number | null;
  isFeatured?: boolean;
  /** `list`: photo beside the text, for phones. `grid`: photo on top, for grids. */
  layout?: "list" | "grid";
  className?: string;
};

const CATEGORY_VALUES = new Set<string>(CATEGORIES.map((c) => c.value));

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * The one Rider part card. It replaces the separate list, product-grid and shop-inventory
 * cards. The answer line carries stock and distance only: no freshness, no "nearest in
 * stock" (docs/DESIGN_SYSTEM.md §13, §17).
 */
export function PartResultCard({
  partId,
  name,
  price,
  category,
  condition,
  brand,
  photoPath,
  compatibleModels = [],
  quantity,
  lowStockThreshold,
  shopName,
  distanceKm,
  isFeatured,
  layout = "list",
  className,
}: Props) {
  const list = layout === "list";
  const glyph = (CATEGORY_VALUES.has(category) ? category : "other") as PartCategory;

  const fits =
    compatibleModels.length > 0
      ? `Fits ${compatibleModels.slice(0, 2).join(", ")}${
          compatibleModels.length > 2 ? ` +${compatibleModels.length - 2}` : ""
        }`
      : null;
  const meta = [condition ? titleCase(condition) : null, fits ?? brand ?? null]
    .filter(Boolean)
    .join(" · ");

  // A grid card without a photo keeps the 4:3 frame, so rows stay aligned beside cards that have
  // photos, but on a lighter tile with a small labelled glyph: a large grey block read as the
  // card's main content on desktop.
  const noGridPhoto = !list && !photoPath;

  const photo = (
    <PhotoTile
      className={cn(
        list ? "h-[92px] w-[92px]" : "aspect-[4/3] w-full rounded-none",
        noGridPhoto && "bg-hover",
        "text-muted-foreground",
      )}
    >
      <SignedImage
        bucket="part-photos"
        path={photoPath}
        alt={name}
        className="h-full w-full object-cover"
        fallbackClassName={cn("h-full w-full", noGridPhoto && "bg-hover")}
        fallback={
          noGridPhoto ? (
            <span className="flex flex-col items-center gap-1.5 text-foreground-tertiary">
              <CategoryIcon category={glyph} className="h-7 w-7" />
              <span className="text-meta">No photo yet</span>
            </span>
          ) : (
            <CategoryIcon category={glyph} className={list ? "h-8 w-8" : "h-10 w-10"} />
          )
        }
      />
      {isFeatured && <FeaturedBadge className="absolute left-1.5 top-1.5" />}
    </PhotoTile>
  );

  const details = (
    <div className={cn("flex min-w-0 flex-1 flex-col", !list && "p-3")}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 break-words text-name line-clamp-2">{name}</h3>
        {list && <span className="shrink-0 text-price tabular-nums">{formatPeso(price)}</span>}
      </div>

      {!list && <p className="mt-1 text-price tabular-nums">{formatPeso(price)}</p>}

      {meta && (
        <p className="mt-1 flex items-center gap-1 text-meta text-muted-foreground">
          {fits && <Wrench aria-hidden className="h-3.5 w-3.5 shrink-0" />}
          <span className="truncate">{meta}</span>
        </p>
      )}

      {(quantity != null || distanceKm !== undefined) && (
        <AnswerLine
          className="mt-1"
          quantity={quantity}
          lowStockThreshold={lowStockThreshold}
          distanceKm={distanceKm}
        />
      )}

      {shopName && (
        <p className="mt-1 flex items-center gap-1 text-meta text-muted-foreground">
          <Store aria-hidden className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{shopName}</span>
        </p>
      )}
    </div>
  );

  return (
    <Link
      to="/customer/parts/$partId"
      params={{ partId }}
      className={cn(
        "group block overflow-hidden rounded-card bg-card shadow-rest transition-[background-color,box-shadow,transform] duration-(--duration-base) ease-standard hover:bg-hover motion-safe:active:scale-[0.99]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        // `hover:` only applies on devices that can hover, so phones keep the resting shadow.
        list ? "flex gap-3 p-3 hover:shadow-raised" : "flex flex-col hover:shadow-raised",
        className,
      )}
    >
      {photo}
      {details}
    </Link>
  );
}
