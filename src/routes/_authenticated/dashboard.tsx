import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { requireShopOwner } from "@/lib/route-guards";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Box, DollarSign, Eye, Heart, MapPinOff, MousePointerClick, Phone, Search, TrendingUp } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { StatCard } from "@/components/StatCard";
import { EmptyState } from "@/components/EmptyState";
import { Notice } from "@/components/Notice";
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
  const {
    data: shop,
    isPending: shopPending,
    isSuccess: shopSuccess,
    isError: shopError,
    refetch: refetchShop,
    isFetching: shopFetching,
  } = useMyShop();
  const navigate = useNavigate();

  useEffect(() => {
    if (profile && profile.role !== "shop_owner") navigate({ to: "/customer", replace: true });
    else if (shopSuccess && !shop && profile?.role === "shop_owner")
      navigate({ to: "/onboarding", replace: true });
  }, [profile, shop, shopSuccess, navigate]);

  const {
    data: parts = [],
    isPending: partsPending,
    isError: partsError,
    failureCount: partsFailureCount,
    refetch: refetchParts,
    isFetching: partsFetching,
  } = useShopParts(shop?.id);
  const [period, setPeriod] = useState<AnalyticsPeriod>("7d");
  const {
    data: analytics,
    isPending: analyticsPending,
    isError: analyticsError,
    failureCount: analyticsFailureCount,
    refetch: refetchAnalytics,
    isFetching: analyticsFetching,
  } = useAnalytics(shop?.id, period);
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
  const partsFailed = partsError || partsFailureCount > 0;
  const analyticsFailed = analyticsError || analyticsFailureCount > 0;
  const availableCount = parts.filter((p) => p.is_available && p.quantity > 0).length;
  const notDiscoverable = !partsPending && !partsFailed && availableCount === 0;

  const [logo, setLogo] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    if (shop?.logo_url) getSignedUrl("shop-logos", shop.logo_url).then((u) => alive && setLogo(u));
    return () => { alive = false; };
  }, [shop?.logo_url]);

  if (shopPending) {
    return (
      <AppShell title="Dashboard">
        <div className="space-y-3 px-4 py-4">
          <Skeleton className="h-20 rounded-2xl" />
          <div className="grid grid-cols-2 gap-2.5">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="col-span-2 h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </AppShell>
    );
  }

  if (shopError) {
    return (
      <AppShell title="Dashboard">
        <div className="px-4 py-4">
          <Notice
            tone="error"
            title="Couldn't load your shop"
            description="Your shop data couldn't be loaded. Check your connection and try again."
            action={
              <Button size="sm" disabled={shopFetching} onClick={() => refetchShop()}>
                {shopFetching ? "Retrying…" : "Try again"}
              </Button>
            }
          />
        </div>
      </AppShell>
    );
  }

  if (!shop) {
    return (
      <AppShell title="Dashboard">
        <div className="space-y-3 px-4 py-4">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell alertCount={alertCount}>
      <header className="bg-primary px-4 pb-12 pt-6 text-primary-foreground">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 sm:gap-3">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-primary-foreground/15 ring-1 ring-primary-foreground/25">
            {logo ? (
              <img src={logo} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-base font-bold">
                {shop?.name?.[0] ?? "P"}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-primary-foreground/75">Welcome back</p>
            <div className="flex min-w-0 items-center gap-1.5">
              <h1 className="truncate text-xl font-bold tracking-tight">{shop?.name ?? "Your shop"}</h1>
              {tier === "premium" && <PremiumCrown className="shrink-0" />}
            </div>
          </div>
          <Link
            to="/pricing"
            className={
              tier === "premium"
                ? "shrink-0 rounded-full bg-accent px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-accent-foreground"
                : "shrink-0 rounded-full border border-primary-foreground/40 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-primary-foreground"
            }
          >
            {tier === "premium" ? "Premium" : "Upgrade"}
          </Link>
        </div>
      </header>

      <section className="-mt-4 px-4">
        {partsFailed ? (
          <Notice
            tone="error"
            title="Inventory couldn't load"
            description="Your inventory data couldn't be loaded. Existing parts are unchanged."
            action={
              <Button size="sm" disabled={partsFetching} onClick={() => refetchParts()}>
                {partsFetching ? "Retrying…" : "Try again"}
              </Button>
            }
          />
        ) : partsPending ? (
          <div className="grid grid-cols-2 gap-2.5">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="col-span-2 h-24 rounded-2xl" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <StatCard label="Parts" value={stats.total} icon={Box} />
            <StatCard label="Low stock" value={stats.low} icon={AlertTriangle} tone="warning" />
            <div className="col-span-2">
              <StatCard label="Inventory value" value={formatPeso(stats.value)} icon={DollarSign} tone="success" />
            </div>
          </div>
        )}

        {shop && (shop.latitude == null || shop.longitude == null) && (
          <Notice
            className="mt-3"
            tone="warning"
            title="Shop location not confirmed"
            description="Add a map location so Riders can see accurate distance and map results."
            action={
              <Button asChild size="sm" variant="outline">
                <Link to="/shop" hash="location">
                  <MapPinOff className="h-3.5 w-3.5" /> Confirm location
                </Link>
              </Button>
            }
          />
        )}

        {notDiscoverable && (
          <Notice
            className="mt-3"
            tone="warning"
            title="Your shop is not yet visible in Rider discovery"
            description="Add at least one available part with a quantity greater than zero."
            action={
              <Button asChild size="sm">
                <Link to="/parts/new">Add Part</Link>
              </Button>
            }
          />
        )}

        {tier === "free" && stats.total >= FREE_PART_LIMIT - 5 && (
          <Notice
            className="mt-3"
            tone="warning"
            title={
              stats.total >= FREE_PART_LIMIT
                ? `You've reached the ${FREE_PART_LIMIT}-part free limit`
                : `${FREE_PART_LIMIT - stats.total} listing slots left on Free`
            }
            description="Premium removes the listing cap and gives your parts priority in Rider search."
            action={
              <Button asChild size="sm" variant="accent">
                <Link to="/pricing">See Premium</Link>
              </Button>
            }
          />
        )}

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Button asChild size="lg"><Link to="/parts/new">+ Add Part</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/inventory">View Inventory</Link></Button>
        </div>

        <div className="mt-6">
          <div className="flex min-w-0 items-center gap-2">
            <TrendingUp className="h-4 w-4 shrink-0 text-primary" />
            <h2 className="section-title truncate">Performance</h2>
          </div>
          <div className="no-scrollbar mt-2 -mx-1 overflow-x-auto px-1 sm:mt-0">
            <PeriodSelector value={period} onChange={setPeriod} />
          </div>
        </div>
        {analyticsFailed ? (
          <Notice
            className="mt-3"
            tone="error"
            title="Performance couldn't load"
            description="Analytics are temporarily unavailable. Your shop and inventory are unaffected."
            action={
              <Button size="sm" disabled={analyticsFetching} onClick={() => refetchAnalytics()}>
                {analyticsFetching ? "Retrying…" : "Try again"}
              </Button>
            }
          />
        ) : analyticsPending ? (
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : (
          <>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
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
            <div className="mt-2.5 grid grid-cols-3 items-stretch gap-2.5 text-center">
              <MiniStat icon={Phone} label="Calls" value={analytics.call_clicks} />
              <MiniStat icon={MousePointerClick} label="Viber" value={analytics.viber_clicks} />
              <MiniStat icon={Heart} label="Saves" value={analytics.favorites_added} />
            </div>

            <h2 className="section-title mb-3 mt-6">Top parts</h2>
            <TopPartsList items={analytics.top_parts} />
          </>
        )}

        <div className="mt-6">
          <h2 className="section-title mb-3">Low stock alerts</h2>
          {partsFailed ? (
            <Notice
              tone="error"
              title="Low stock alerts unavailable"
              description="Inventory couldn't be loaded, so stock alerts can't be calculated right now."
              action={
                <Button size="sm" disabled={partsFetching} onClick={() => refetchParts()}>
                  {partsFetching ? "Retrying…" : "Try again"}
                </Button>
              }
            />
          ) : partsPending ? (
            <Skeleton className="h-20 w-full rounded-2xl" />
          ) : parts.length === 0 ? (
            <EmptyState
              title="No parts yet"
              description="Add your first part to get started."
              action={<Button asChild><Link to="/parts/new">Add first part</Link></Button>}
            />
          ) : lowStock.length === 0 ? (
            <Notice tone="success" title="All stock levels are healthy" />
          ) : (
            <div className="space-y-2.5">
              {lowStock.slice(0, 5).map((p) => (
                <Card key={p.id} className="flex items-center gap-3 p-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-warning-soft text-warning">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.quantity === 0 ? "Out of stock" : `Only ${p.quantity} left`}
                    </p>
                  </div>
                  <Button size="sm" variant="secondary" asChild className="shrink-0">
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
    <Card className="flex flex-col items-center gap-0.5 p-2.5">
      <Icon className="h-3.5 w-3.5 text-primary" />
      <p className="text-base font-bold tabular-nums text-foreground">{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
    </Card>
  );
}