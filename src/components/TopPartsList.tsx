import { Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { SignedImage } from "@/components/customer/SignedImage";
import type { TopPart } from "@/hooks/useAnalytics";

export function TopPartsList({ items }: { items: TopPart[] }) {
  if (!items || items.length === 0) {
    return (
      <Card className="p-4 text-sm text-muted-foreground">
        No part views yet. Your top listings will appear here as customers browse.
      </Card>
    );
  }
  return (
    <div className="space-y-2">
      {items.map((p, i) => (
        <Card key={p.id} className="flex items-center gap-3 p-2">
          <span className="w-5 shrink-0 text-center text-sm font-bold text-muted-foreground">
            {i + 1}
          </span>
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg">
            <SignedImage
              bucket="part-photos"
              path={p.photo_urls?.[0]}
              alt={p.name}
              className="h-10 w-10 object-cover"
              fallbackClassName="h-10 w-10"
            />
          </div>
          <div className="min-w-0 flex-1">
            <Link
              to="/parts/$id"
              params={{ id: p.id }}
              className="line-clamp-1 text-sm font-medium hover:underline"
            >
              {p.name}
            </Link>
            <p className="text-xs text-muted-foreground">
              {p.views} view{p.views === 1 ? "" : "s"}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}