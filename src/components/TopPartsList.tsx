import { Link } from "@tanstack/react-router";
import { SignedImage } from "@/components/customer/SignedImage";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
import { PhotoTile } from "@/components/system/PhotoTile";
import type { TopPart } from "@/hooks/useAnalytics";

export function TopPartsList({ items }: { items: TopPart[] }) {
  if (!items || items.length === 0) {
    return (
      <p className="rounded-card bg-surface-muted p-4 text-meta text-muted-foreground">
        No part views yet. Your top listings will appear here as customers browse.
      </p>
    );
  }
  return (
    <GroupedList>
      {items.map((p, i) => (
        <GroupedListItem key={p.id} inset={72} className="py-2.5">
          <div className="flex items-center gap-3">
            <span className="w-5 shrink-0 text-center text-sm font-bold tabular-nums text-muted-foreground">
              {i + 1}
            </span>
            <PhotoTile className="h-11 w-11">
              <SignedImage
                bucket="part-photos"
                path={p.photo_urls?.[0]}
                alt=""
                className="h-11 w-11 object-cover"
                fallbackClassName="h-11 w-11 bg-transparent"
              />
            </PhotoTile>
            <div className="min-w-0 flex-1">
              <Link
                to="/parts/$id"
                params={{ id: p.id }}
                className="line-clamp-1 rounded-tag text-name text-foreground after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {p.name}
              </Link>
              <p className="text-meta tabular-nums text-muted-foreground">
                {p.views} view{p.views === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </GroupedListItem>
      ))}
    </GroupedList>
  );
}
