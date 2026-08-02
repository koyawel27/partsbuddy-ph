import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { requireShopOwner } from "@/lib/route-guards";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Box, DollarSign, Eye, Heart, MapPinOff, MousePointerClick, Phone, Search, TrendingUp } from "lucide-react";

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
import { AnalyticsCard } from "@/components/AnalyticsCard";
import { PeriodSelector } from "@/components/PeriodSelector";
import { TopPartsList } from "@/components/TopPartsList";
import { trendPct, useAnalytics, type AnalyticsPeriod } from "@/hooks/useAnalytics";
import { PremiumCrown } from "@/components/FeaturedBadge";
import { FREE_PART_LIMIT, useSubscription } from "@/hooks/useSubscription";

export const Route = createFileRoute("/_authenticated/dashboard")({
  beforeLoad: requireShopOwner,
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
  const [period, setPeriod] = useState<AnalyticsPeriod>("7d");
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics(shop?.id, period);
  const { data: sub } = useSubscription(shop?.id);
  const tier = sub?.tier ?? shop?.subscription_tier ?? "free";

  const stats = useMemo(() => {
    const total = parts.length;
    const low = parts.filter((p) => p.quantity <= p.low_stock_threshold).length;
    const value = parts.reduce((s, p) => s + Number(p.price) * p.quantity, 0);
    return { total, low, value };
  }, [parts]);

  const lowStock = parts.filter((p) => p.quantity <= p.low_stock_threshold);
  const alertCount = lowStock.length;
  const availableCount = parts.filter((p) => p.is_available && p.quantity > 0).length;
  const notDiscoverable = !partsLoading && availableCount === 0;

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
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Welcome back</p>
            <div className="flex items-center gap-1.5">
              <h1 className="truncate text-lg font-bold">{shop?.name ?? "Your shop"}</h1>
              {tier === "premium" && <PremiumCrown />}
            </div>
          </div>
          <Link
            to="/pricing"
            className="rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-foreground"
          >
            {tier === "premium" ? "Premium" : "Upgrade"}
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <StatCard label="Parts" value={stats.total} icon={Box} />
          <StatCard label="Low stock" value={stats.low} icon={AlertTriangle} tone="warning" />
          <div className="col-span-2">
            <StatCard label="Inventory value" value={formatPeso(stats.value)} icon={DollarSign} tone="success" />
          </div>
        </div>

        {shop && (shop.latitude == null || shop.longitude == null) && (
          <Card className="mt-3 border-warning/40 bg-warning/10 p-3">
            <div className="flex items-start gap-3">
              <MapPinOff className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Shop location not confirmed</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Add a map location so Riders can see accurate distance and map results.
                </p>
                <Button asChild size="sm" variant="outline" className="mt-3 h-8">
                  <Link to="/shop" hash="location">Confirm location</Link>
                </Button>
              </div>
            </div>
          </Card>
        )}

        {notDiscoverable && (
          <Card className="mt-3 border-warning/40 bg-warning/10 p-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Your shop is not yet visible in Rider discovery</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Add at least one available part with a quantity greater than zero.
                </p>
                <Button asChild size="sm" className="mt-3 h-8">
                  <Link to="/parts/new">Add Part</Link>
                </Button>
              </div>
            </div>
          </Card>
        )}

        {tier === "free" && stats.total >= FREE_PART_LIMIT - 5 && (
          <Card className="mt-3 flex items-center gap-3 border-warning/40 bg-warning/10 p-3 text-xs">
            <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />
            <p className="flex-1">
              {stats.total >= FREE_PART_LIMIT
                ? `You've reached the ${FREE_PART_LIMIT}-part free limit.`
                : `${FREE_PART_LIMIT - stats.total} slots left on Free.`}
            </p>
            <Button asChild size="sm" className="h-7"><Link to="/pricing">Upgrade</Link></Button>
          </Card>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button asChild size="lg" className="h-12"><Link to="/parts/new">+ Add Part</Link></Button>
          <Button asChild size="lg" variant="outline" className="h-12"><Link to="/inventory">View Inventory</Link></Button>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Performance</h2>
          </div>
          <PeriodSelector value={period} onChange={setPeriod} />
        </div>
        {analyticsLoading || !analytics ? (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        ) : (
          <>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <AnalyticsCard
                label="Shop views"
                value={analytics.total_views}
                icon={Eye}
                trendPct={trendPct(analytics.total_views, analytics.total_views_prev)}
              />
              <AnalyticsCard
                label="Part views"
                value={analytics.part_views}
                icon={Box}
                tone="success"
                trendPct={trendPct(analytics.part_views, analytics.part_views_prev)}
              />
              <AnalyticsCard
                label="Search impressions"
                value={analytics.search_appearances}
                icon={Search}
                tone="muted"
                trendPct={trendPct(analytics.search_appearances, analytics.search_appearances_prev)}
              />
              <AnalyticsCard
                label="Contact clicks"
                value={analytics.call_clicks + analytics.viber_clicks + analytics.direction_clicks}
                icon={MousePointerClick}
                tone="warning"
                trendPct={trendPct(
                  analytics.call_clicks + analytics.viber_clicks + analytics.direction_clicks,
                  analytics.actions_prev,
                )}
              />
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
              <MiniStat icon={Phone} label="Calls" value={analytics.call_clicks} />
              <MiniStat icon={MousePointerClick} label="Viber" value={analytics.viber_clicks} />
              <MiniStat icon={Heart} label="Saves" value={analytics.favorites_added} />
            </div>

            <h2 className="mb-2 mt-6 text-sm font-semibold">Top parts</h2>
            <TopPartsList items={analytics.top_parts} />
          </>
        )}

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

function MiniStat({ icon: Icon, label, value }: { icon: typeof Eye; label: string; value: number }) {
  return (
    <Card className="flex flex-col items-center gap-0.5 p-2">
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      <p className="text-sm font-bold tabular-nums">{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
    </Card>
  );
}