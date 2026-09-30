import { useEffect, useState } from "react";
import { Minus, Pencil, Plus, Trash2 } from "lucide-react";

import { StockBadge } from "@/components/customer/DistanceBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import type { Part } from "@/hooks/useParts";
import { getSignedUrl } from "@/lib/storage";
import { formatPeso } from "@/lib/validation";

export function PartCard({
  part,
  onEdit,
  onDelete,
  onQuantity,
}: {
  part: Part;
  onEdit: () => void;
  onDelete: () => void;
  onQuantity: (next: number) => void;
}) {
  const [thumb, setThumb] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    if (part.photo_urls?.[0]) {
      getSignedUrl("part-photos", part.photo_urls[0]).then((url) => {
        if (alive) {
          setThumb(url);
        }
      });
    } else {
      setThumb(null);
    }

    return () => {
      alive = false;
    };
  }, [part.photo_urls]);

  return (
    <Card className="w-full overflow-hidden p-2.5">
      <div className="flex w-full gap-2.5">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
          {thumb ? (
            <img
              src={thumb}
              alt={part.name}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="grid h-full w-full place-items-center px-1 text-center text-[9px] text-muted-foreground">
              No photo
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 break-words text-[14px] font-semibold leading-snug text-foreground">
            {part.name}
          </h3>

          <p className="mt-0.5 text-base font-bold tabular-nums text-foreground">
            {formatPeso(part.price)}
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            <StockBadge quantity={part.quantity} threshold={part.low_stock_threshold} />

            <Badge
              variant="secondary"
              className="rounded-full px-2 py-0 text-[9px] font-medium capitalize"
            >
              {part.category}
            </Badge>

            <Badge
              variant="outline"
              className="rounded-full px-2 py-0 text-[9px] font-medium capitalize"
            >
              {part.condition}
            </Badge>
          </div>

          <p className="mt-1 text-[10px] leading-tight text-muted-foreground">
            {part.quantity} in stock · alerts below {part.low_stock_threshold}
          </p>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-t border-border pt-2.5">
        <div className="flex items-center gap-0.5 rounded-xl bg-surface-muted p-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 rounded-lg bg-card text-primary shadow-[var(--shadow-card)] hover:bg-primary-soft"
            onClick={() => onQuantity(Math.max(0, part.quantity - 1))}
            disabled={part.quantity === 0}
            aria-label="Decrease quantity"
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>

          <span className="min-w-[2.5ch] text-center text-xs font-bold tabular-nums text-foreground">
            {part.quantity}
          </span>

          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 rounded-lg bg-card text-primary shadow-[var(--shadow-card)] hover:bg-primary-soft"
            onClick={() => onQuantity(part.quantity + 1)}
            aria-label="Increase quantity"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <Button variant="outline" size="sm" className="h-9 w-full gap-1.5 text-xs" onClick={onEdit}>
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Button>

        <Button
          size="icon"
          variant="destructiveGhost"
          className="h-9 w-9"
          onClick={onDelete}
          aria-label={`Delete ${part.name}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </Card>
  );
}
