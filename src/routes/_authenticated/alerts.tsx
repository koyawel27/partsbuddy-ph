import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { AlertTriangle, PackageX } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyShop } from "@/hooks/useShop";
import { useShopParts } from "@/hooks/useParts";

export const Route = createFileRoute("/_authenticated/alerts")({
  beforeLoad: ({ context }) => {
    if (context.role !== "shop_owner") throw redirect({ to: "/customer" });
    throw redirect({ to: "/notifications" });
  },
  head: () => ({
    meta: [
      { title: "Alerts — PartsPH" },
      { name: "description", content: "Parts that are running low or out of stock." },
      { property: "og:title", content: "Alerts — PartsPH" },
      { property: "og:description", content: "Parts that are running low or out of stock." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Alerts,
});

function Alerts() {
  const { data: shop } = useMyShop();
  const { data: parts = [], isLoading } = useShopParts(shop?.id);
  const low = parts.filter((p) => p.quantity <= p.low_stock_threshold);

  return (
    <AppShell title="Alerts" alertCount={low.length}>
      <div className="px-4 py-4 space-y-2">
        {isLoading ? (
          [1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)
        ) : low.length === 0 ? (
          <EmptyState icon={<PackageX className="h-8 w-8" />} title="No alerts"
            description="All your parts are stocked." />
        ) : (
          low.map((p) => (
            <Card key={p.id} className="flex items-center gap-3 p-3">
              <AlertTriangle className="h-5 w-5 shrink-0 text-warning" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground">
                  {p.quantity === 0 ? "Out of stock" : `Only ${p.quantity} left (threshold ${p.low_stock_threshold})`}
                </p>
              </div>
              <Button size="sm" variant="outline" asChild>
                <Link to="/parts/$id" params={{ id: p.id }}>Restock</Link>
              </Button>
            </Card>
          ))
        )}
      </div>
    </AppShell>
  );
}