import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Box, AlertTriangle, DollarSign, Plus } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { StatCard } from "@/components/StatCard";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { useProfile } from "@/hooks/useAuth";
import { useMyShop } from "@/hooks/useShop";
import { useShopParts } from "@/hooks/useParts";
import { formatPeso } from "@/lib/validation";
import { getSignedUrl } from "@/lib/storage";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — PartsPH" },
      { name: "description", content: "Track parts, low stock, and inventory value at a glance." },
      { property: "og:title", content: "Dashboard — PartsPH" },
      { property: "og:description", content: "Track parts, low stock, and inventory value at a glance." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { data: profile } = useProfile();
  const { data: shop, isLoading: shopLoading } = useMyShop();
  const navigate = useNavigate();

  useEffect(() => {
    if (profile && profile.role !== "shop_owner") navigate({ to: "/customer", replace: true });
    else if (!shopLoading && !shop && profile?.role === "shop_owner")
      navigate({ to: "/onboarding", replace: true });
  }, [profile, shop, shopLoading, navigate]);

  const { data: parts = [], isLoading: partsLoading } = useShopParts(shop?.id);

  const stats = useMemo(() => {
    const total = parts.length;
    const low = parts.filter((p) => p.quantity <= p.low_stock_threshold).length;
    const value = parts.reduce((s, p) => s + Number(p.price) * p.quantity, 0);
    return { total, low, value };
  }, [parts]);

  const lowStock = parts.filter((p) => p.quantity <= p.low_stock_threshold);
  const alertCount = lowStock.length;

  const [logo, setLogo] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    if (shop?.logo_url) getSignedUrl("shop-logos", shop.logo_url).then((u) => alive && setLogo(u));
    return () => { alive = false; };
  }, [shop?.logo_url]);

  return (
    <AppShell alertCount={alertCount}>
      <section className="px-4 pt-5">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-secondary">
            {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : (
              <div className="grid h-full w-full place-items-center text-sm font-bold text-primary">
                {shop?.name?.[0] ?? "P"}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Welcome back</p>
            <h1 className="truncate text-lg font-bold">{shop?.name ?? "Your shop"}</h1>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          <StatCard label="Parts" value={stats.total} icon={Box} />
          <StatCard label="Low stock" value={stats.low} icon={AlertTriangle} tone="warning" />
          <StatCard label="Value" value={formatPeso(stats.value)} icon={DollarSign} tone="success" />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button asChild size="lg" className="h-12"><Link to="/parts/new">+ Add Part</Link></Button>
          <Button asChild size="lg" variant="outline" className="h-12"><Link to="/inventory">View Inventory</Link></Button>
        </div>

        <div className="mt-6">
          <h2 className="mb-2 text-sm font-semibold">Low stock alerts</h2>
          {partsLoading ? (
            <Skeleton className="h-20 w-full rounded-xl" />
          ) : parts.length === 0 ? (
            <EmptyState
              title="No parts yet"
              description="Add your first part to get started."
              action={<Button asChild><Link to="/parts/new">Add first part</Link></Button>}
            />
          ) : lowStock.length === 0 ? (
            <Card className="p-4 text-sm text-muted-foreground">All stock levels are healthy.</Card>
          ) : (
            <div className="space-y-2">
              {lowStock.slice(0, 5).map((p) => (
                <Card key={p.id} className="flex items-center gap-3 p-3">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-warning" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.quantity === 0 ? "Out of stock" : `Only ${p.quantity} left`}
                    </p>
                  </div>
                  <Button size="sm" variant="ghost" asChild>
                    <Link to="/parts/$id" params={{ id: p.id }}>Manage</Link>
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}