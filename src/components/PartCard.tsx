import { Minus, Plus, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPeso } from "@/lib/validation";
import type { Part } from "@/hooks/useParts";
import { useEffect, useState } from "react";
import { getSignedUrl } from "@/lib/storage";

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
      getSignedUrl("part-photos", part.photo_urls[0]).then((u) => alive && setThumb(u));
    }
    return () => { alive = false; };
  }, [part.photo_urls]);

  const low = part.quantity > 0 && part.quantity <= part.low_stock_threshold;
  const out = part.quantity === 0;

  return (
    <Card className="overflow-hidden p-3 shadow-sm">
      <div className="flex gap-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
          {thumb ? (
            <img src={thumb} alt={part.name} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <div className="grid h-full w-full place-items-center text-xs text-muted-foreground">No photo</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-sm font-semibold leading-tight">{part.name}</h3>
            <span className="shrink-0 text-sm font-bold text-primary tabular-nums">
              {formatPeso(part.price)}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            <Badge variant="secondary" className="rounded-full text-[10px] capitalize">
              {part.category}
            </Badge>
            {out ? (
              <Badge className="rounded-full bg-destructive text-destructive-foreground text-[10px]">
                Out of stock
              </Badge>
            ) : low ? (
              <Badge className="rounded-full bg-warning text-warning-foreground text-[10px]">
                Low: {part.quantity}
              </Badge>
            ) : (
              <Badge variant="outline" className="rounded-full text-[10px]">
                Qty {part.quantity}
              </Badge>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="outline"
                className="h-8 w-8"
                onClick={() => onQuantity(Math.max(0, part.quantity - 1))}
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <span className="min-w-[2ch] text-center text-sm font-medium tabular-nums">
                {part.quantity}
              </span>
              <Button
                size="icon"
                variant="outline"
                className="h-8 w-8"
                onClick={() => onQuantity(part.quantity + 1)}
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="flex items-center gap-1">
              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={onEdit} aria-label="Edit">
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={onDelete}
                aria-label="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}