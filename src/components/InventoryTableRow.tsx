import { useEffect, useState } from "react";
import { Minus, Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Part } from "@/hooks/useParts";
import { getSignedUrl } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { formatPeso } from "@/lib/validation";

export function InventoryTableRow({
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

  const outOfStock = part.quantity === 0;

  const lowStock = part.quantity > 0 && part.quantity <= part.low_stock_threshold;

  return (
    <div className="grid min-h-[82px] grid-cols-[minmax(200px,2fr)_minmax(90px,0.65fr)_minmax(165px,1fr)_minmax(110px,0.8fr)_80px] items-center gap-3 border-b border-border px-4 py-3 last:border-b-0">
      <div className="flex min-w-0 items-center gap-3">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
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

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{part.name}</p>

          <p className="mt-1 truncate text-xs text-muted-foreground">
            {part.brand ? `${part.brand} · ` : ""}
            <span className="capitalize">{part.condition}</span>
          </p>
        </div>
      </div>

      <p className="text-sm font-bold tabular-nums text-foreground">{formatPeso(part.price)}</p>

      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex shrink-0 items-center rounded-xl bg-surface-muted p-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 rounded-lg bg-card text-primary shadow-[var(--shadow-card)] hover:bg-primary-soft"
            onClick={() => onQuantity(Math.max(0, part.quantity - 1))}
            disabled={part.quantity === 0}
            aria-label={`Decrease quantity for ${part.name}`}
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>

          <span className="min-w-[3ch] px-1 text-center text-sm font-bold tabular-nums">
            {part.quantity}
          </span>

          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 rounded-lg bg-card text-primary shadow-[var(--shadow-card)] hover:bg-primary-soft"
            onClick={() => onQuantity(part.quantity + 1)}
            aria-label={`Increase quantity for ${part.name}`}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <span
          className={cn(
            "truncate text-xs font-semibold",
            outOfStock ? "text-destructive" : lowStock ? "text-warning" : "text-success",
          )}
        >
          {outOfStock ? "Out" : lowStock ? "Low" : "In stock"}
        </span>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm capitalize text-foreground">{part.category}</p>

        <p className="mt-1 truncate text-xs text-muted-foreground">
          Alert below {part.low_stock_threshold}
        </p>
      </div>

      <div className="flex justify-end gap-1">
        <Button
          size="icon"
          variant="ghost"
          className="h-9 w-9"
          onClick={onEdit}
          aria-label={`Edit ${part.name}`}
          title="Edit"
        >
          <Pencil className="h-4 w-4" />
        </Button>

        <Button
          size="icon"
          variant="destructiveGhost"
          className="h-9 w-9"
          onClick={onDelete}
          aria-label={`Delete ${part.name}`}
          title="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
