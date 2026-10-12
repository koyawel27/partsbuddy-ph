import { Link } from "@tanstack/react-router";
import { ImageOff, MoreVertical, Pencil, Trash2 } from "lucide-react";

import { SignedImage } from "@/components/customer/SignedImage";
import { CategoryIcon, type PartCategory } from "@/components/system/CategoryIcon";
import { PhotoTile } from "@/components/system/PhotoTile";
import { QuantityStepper } from "@/components/system/QuantityStepper";
import { StatusText } from "@/components/system/StatusText";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { Part } from "@/hooks/useParts";
import { stockState, type StockState } from "@/lib/stock-state";
import { cn } from "@/lib/utils";
import { formatPeso } from "@/lib/validation";

const STATE_LABEL: Record<StockState, { tone: "ok" | "warn" | "bad"; text: string }> = {
  in: { tone: "ok", text: "In stock" },
  low: { tone: "warn", text: "Low stock" },
  out: { tone: "bad", text: "Out of stock" },
};

/**
 * A listing in the Owner's stock list and the Today queue (docs/DESIGN_SYSTEM.md §16d).
 *
 * Phone: the name and price line sits on top (the whole block opens the editor), and the stock
 * state and −/+ stepper sit on the line below, where a thumb reaches them. When the list is
 * 42rem or wider (tablets) the same row becomes a single line, so a screen shows more parts.
 * The layout follows the list's own width through a container query, so it stays right when
 * Today puts the queue in a narrower column.
 *
 * `mode="photo"` is for listings with no photo: the action is "Add photo" instead of restocking.
 */
export function PartRow({
  part,
  mode = "stock",
  onQuantity,
  onDelete,
}: {
  part: Part;
  mode?: "stock" | "photo";
  onQuantity: (next: number) => void;
  onDelete?: () => void;
}) {
  const state = STATE_LABEL[stockState(part)];
  const category = part.category as PartCategory;
  const meta = [part.brand, part.condition].filter(Boolean);

  return (
    <div className="@container">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 @2xl:flex-nowrap @2xl:gap-x-4">
        <Link
          to="/parts/$id"
          params={{ id: part.id }}
          className="order-1 -m-1 flex min-w-0 flex-1 items-center gap-3 rounded-control p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PhotoTile className="h-14 w-14">
            <SignedImage
              bucket="part-photos"
              path={part.photo_urls?.[0]}
              alt=""
              className="h-14 w-14 object-cover"
              fallbackClassName="h-14 w-14 bg-transparent"
              fallback={
                <CategoryIcon category={category} className="h-6 w-6 text-foreground-tertiary" />
              }
            />
          </PhotoTile>

          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 block break-words text-name text-foreground">
              {part.name}
            </span>

            <span className="mt-0.5 block truncate text-meta text-muted-foreground">
              <span className="font-bold tabular-nums text-foreground">
                {formatPeso(part.price)}
              </span>
              {meta.length > 0 && <span className="capitalize"> · {meta.join(" · ")}</span>}
            </span>
          </span>
        </Link>

        {onDelete && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="order-2 -mr-1.5 shrink-0 @2xl:order-3"
                aria-label={`More actions for ${part.name}`}
              >
                <MoreVertical aria-hidden />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="min-w-40">
              <DropdownMenuItem asChild className="min-h-11">
                <Link to="/parts/$id" params={{ id: part.id }}>
                  <Pencil aria-hidden />
                  Edit
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem
                className="min-h-11 text-destructive focus:text-destructive"
                onSelect={onDelete}
              >
                <Trash2 aria-hidden />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <div
          className={cn(
            "order-3 flex basis-full items-center justify-between gap-3 pl-[68px] @2xl:order-2 @2xl:basis-auto @2xl:gap-5 @2xl:pl-0",
          )}
        >
          {mode === "photo" ? (
            <>
              <StatusText tone="neutral">
                <ImageOff className="h-3.5 w-3.5" aria-hidden />
                No photo
              </StatusText>

              <Button asChild variant="secondary">
                <Link to="/parts/$id" params={{ id: part.id }}>
                  Add photo
                </Link>
              </Button>
            </>
          ) : (
            <>
              <StatusText tone={state.tone} className="@2xl:w-[6.5rem]">
                {state.text}
              </StatusText>

              <QuantityStepper
                value={part.quantity}
                label={part.name}
                onDecrement={() => onQuantity(Math.max(0, part.quantity - 1))}
                onIncrement={() => onQuantity(part.quantity + 1)}
                decrementDisabled={part.quantity === 0}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
