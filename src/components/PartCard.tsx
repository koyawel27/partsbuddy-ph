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
    <Card className="w-full overflow-hidden p-3 shadow-sm">
      <div className="flex w-full gap-3">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
          {thumb ? (
            <img src={thumb} alt={part.name} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <div className="grid h-full w-full place-items-center px-1 text-center text-[10px] text-muted-foreground">
              No photo
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 break-words text-sm font-semibold leading-snug">{part.name}</h3>
          <p className="mt-1 text-base font-bold text-primary tabular-nums">{formatPeso(part.price)}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            <Badge variant="secondary" className="rounded-full text-[10px] capitalize">
              {part.category}
            </Badge>
            <Badge variant="outline" className="rounded-full text-[10px] capitalize">
              {part.condition}
            </Badge>
          </div>
          <div className="mt-1.5">
            {out ? (
              <Badge className="rounded-full bg-destructive text-[10px] text-destructive-foreground">
                Out of stock
              </Badge>
            ) : low ? (
              <Badge className="rounded-full bg-warning text-[10px] text-warning-foreground">
                Low stock · {part.quantity} left
              </Badge>
            ) : (
              <Badge variant="outline" className="rounded-full text-[10px]">
                In stock · {part.quantity}
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="outline"
            className="h-9 w-9"
            onClick={() => onQuantity(Math.max(0, part.quantity - 1))}
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="min-w-[2.5ch] text-center text-sm font-semibold tabular-nums">
            {part.quantity}
          </span>
          <Button
            size="icon"
            variant="outline"
            className="h-9 w-9"
            onClick={() => onQuantity(part.quantity + 1)}
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <Button variant="outline" size="sm" className="h-9 w-full gap-1.5" onClick={onEdit}>
          <Pencil className="h-3.5 w-3.5" /> Edit
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="h-9 w-9 text-destructive hover:text-destructive"
          onClick={onDelete}
          aria-label="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}