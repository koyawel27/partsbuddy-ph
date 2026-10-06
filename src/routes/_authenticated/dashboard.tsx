import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Box,
  DollarSign,
  Eye,
  Heart,
  MapPinOff,
  MousePointerClick,
  Phone,
  Search,
  TrendingUp,
} from "lucide-react";

import { AnalyticsCard } from "@/components/AnalyticsCard";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PremiumCrown } from "@/components/FeaturedBadge";
import { Notice } from "@/components/Notice";
import { PerformanceChart } from "@/components/PerformanceChart";
import { PeriodSelector } from "@/components/PeriodSelector";
import { StatCard } from "@/components/StatCard";
import { TopPartsList } from "@/components/TopPartsList";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { trendPct, useAnalytics, type AnalyticsPeriod } from "@/hooks/useAnalytics";
import { useProfile } from "@/hooks/useAuth";
import { useShopParts } from "@/hooks/useParts";
import { useMyShop } from "@/hooks/useShop";
import { FREE_PART_LIMIT, useSubscription } from "@/hooks/useSubscription";
import { requireShopOwner } from "@/lib/route-guards";
import { getSignedUrl } from "@/lib/storage";
import { formatPeso } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/dashboard")({
  beforeLoad: requireShopOwner,
  head: () => ({
    meta: [
      { title: "Dashboard — PartsPH" },
      {
        name: "description",
        content: "Track parts, low stock, and inventory value at a glance.",
      },
      {
        property: "og:title",
        content: "Dashboard — PartsPH",
      },
      {
        property: "og:description",
        content: "Track parts, low stock, and inventory value at a glance.",
      },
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
    if (profile && profile.role !== "shop_owner") {
      navigate({ to: "/customer", replace: true });
    } else if (shopSuccess && !shop && profile?.role === "shop_owner") {
      navigate({ to: "/onboarding", replace: true });
    }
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

    const low = parts.filter((part) => part.quantity <= part.low_stock_threshold).length;

    const value = parts.reduce((sum, part) => sum + Number(part.price) * part.quantity, 0);

    return { total, low, value };
  }, [parts]);

  const lowStock = parts.filter((part) => part.quantity <= part.low_stock_threshold);

  const partsFailed = partsError || partsFailureCount > 0;

  const analyticsFailed = analyticsError || analyticsFailureCount > 0;

  const availableCount = parts.filter((part) => part.is_available && part.quantity > 0).length;

  const notDiscoverable = !partsPending && !partsFailed && availableCount === 0;

  const [logo, setLogo] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    if (shop?.logo_url) {
      getSignedUrl("shop-logos", shop.logo_url).then((url) => {
        if (alive) {
          setLogo(url);
        }
      });
    } else {
      setLogo(null);
    }

    return () => {
      alive = false;
    };
  }, [shop?.logo_url]);

  if (shopPending) {
    return (
      <AppShell>
        <div className="space-y-4 px-4 py-4 lg:px-8 lg:py-6">
          <Skeleton className="h-24 rounded-2xl" />

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
          </div>

          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </AppShell>
    );
  }

  if (shopError) {
    return (
      <AppShell title="Dashboard">
        <div className="px-4 py-4 lg:px-8 lg:py-8">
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
        <div className="space-y-3 px-4 py-4 lg:px-8 lg:py-8">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </AppShell>
    );
  }

  const contactClicks = analytics
    ? analytics.call_clicks + analytics.viber_clicks + analytics.direction_clicks
    : 0;

  return (
    <AppShell>
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-5 lg:px-8 lg:py-5">
          <div className="flex min-w-0 items-center gap-4 lg:gap-6">
            <div className="flex min-w-0 flex-1 items-center gap-3 lg:max-w-[340px]">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-primary-foreground/15 ring-1 ring-primary-foreground/25 lg:h-14 lg:w-14">
                {logo ? (
                  <img src={logo} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center text-base font-bold">
                    {shop.name?.[0] ?? "P"}
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <p className="text-[12px] font-medium text-primary-foreground/75">Welcome back</p>

                <div className="flex min-w-0 items-center gap-1.5">
                  <h1 className="truncate text-xl font-bold tracking-tight lg:text-2xl">
                    {shop.name ?? "Your shop"}
                  </h1>

                  {tier === "premium" && <PremiumCrown className="shrink-0" />}
                </div>
              </div>
            </div>

            <div className="hidden min-w-0 flex-1 grid-cols-4 gap-3 lg:grid">
              {analyticsPending ? (
                <>
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-14 animate-pulse rounded-xl bg-primary-foreground/10"
                    />
                  ))}
                </>
              ) : analytics ? (
                <>
                  <HeaderMetric icon={Heart} label="Saves" value={analytics.favorites_added} />

                  <HeaderMetric icon={Phone} label="Calls" value={analytics.call_clicks} />

                  <HeaderMetric
                    icon={MousePointerClick}
                    label="Viber"
                    value={analytics.viber_clicks}
                  />

                  <HeaderMetric
                    icon={MousePointerClick}
                    label="Contact clicks"
                    value={contactClicks}
                  />
                </>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1440px] px-4 lg:px-8 lg:py-5">
        <section className="-mt-4 lg:mt-0">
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
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 lg:gap-4">
              <Skeleton className="col-span-2 h-20 rounded-2xl lg:col-span-1" />
              <Skeleton className="h-20 rounded-2xl" />
              <Skeleton className="h-20 rounded-2xl" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 lg:gap-4">
              <div className="col-span-2 lg:col-span-1">
                <StatCard
                  label="Inventory value"
                  value={formatPeso(stats.value)}
                  icon={DollarSign}
                  tone="success"
                />
              </div>

              <StatCard label="Parts" value={stats.total} icon={Box} />

              <StatCard label="Low stock" value={stats.low} icon={AlertTriangle} tone="warning" />
            </div>
          )}
        </section>

        <div className="mt-4 space-y-3">
          {(shop.latitude == null || shop.longitude == null) && (
            <Notice
              tone="warning"
              title="Shop location not confirmed"
              description="Add a map location so Riders can see accurate distance and map results."
              action={
                <Button asChild size="sm" variant="outline">
                  <Link to="/shop" hash="location">
                    <MapPinOff className="h-3.5 w-3.5" />
                    Confirm location
                  </Link>
                </Button>
              }
            />
          )}

          {notDiscoverable && (
            <Notice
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
              tone="warning"
              title={
                stats.total >= FREE_PART_LIMIT
                  ? `You've reached the ${FREE_PART_LIMIT}-part free limit`
                  : `${FREE_PART_LIMIT - stats.total} listing slots left on Free`
              }
              description="Premium removes the listing cap and gives your parts priority in Rider search."
              action={
                <Button asChild size="sm" variant="secondary">
                  <Link to="/pricing">See Premium</Link>
                </Button>
              }
            />
          )}
        </div>

        <section className="mt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2">
              <TrendingUp className="h-4 w-4 shrink-0 text-primary" />

              <div>
                <h2 className="section-title">Performance</h2>

                <p className="mt-0.5 hidden text-xs text-muted-foreground lg:block">
                  Rider activity and engagement with your shop.
                </p>
              </div>
            </div>

            <div className="no-scrollbar -mx-1 overflow-x-auto px-1 sm:mx-0 sm:overflow-visible sm:px-0">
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
            <>
              <div className="mt-3 grid grid-cols-2 gap-2.5 lg:hidden">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-24 rounded-2xl" />
                ))}
              </div>

              <div className="mt-4 hidden lg:block">
                <Skeleton className="h-[390px] rounded-2xl" />
              </div>
            </>
          ) : analytics ? (
            <>
              <div className="mt-3 lg:hidden">
                <div className="grid grid-cols-2 gap-2.5">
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
                    trendPct={trendPct(
                      analytics.search_appearances,
                      analytics.search_appearances_prev,
                    )}
                  />

                  <AnalyticsCard
                    label="Contact clicks"
                    value={contactClicks}
                    icon={MousePointerClick}
                    tone="warning"
                    trendPct={trendPct(contactClicks, analytics.actions_prev)}
                  />
                </div>

                <div className="mt-2.5 grid grid-cols-3 items-stretch gap-2.5 text-center">
                  <MiniStat icon={Phone} label="Calls" value={analytics.call_clicks} />

                  <MiniStat icon={MousePointerClick} label="Viber" value={analytics.viber_clicks} />

                  <MiniStat icon={Heart} label="Saves" value={analytics.favorites_added} />
                </div>
              </div>

              <div className="mt-4 hidden lg:block">
                <PerformanceChart data={analytics.performance_series} />
              </div>
            </>
          ) : null}
        </section>

        <div className="mt-7 grid gap-4 pb-6 lg:grid-cols-2 lg:pb-8">
          <section className="lg:rounded-2xl lg:border lg:border-border lg:bg-card lg:p-5">
            <h2 className="section-title mb-3">Top parts</h2>

            {analyticsFailed ? (
              <Notice
                tone="error"
                title="Top parts unavailable"
                description="Performance data couldn't be loaded right now."
              />
            ) : analyticsPending ? (
              <Skeleton className="h-36 rounded-2xl" />
            ) : analytics ? (
              <TopPartsList items={analytics.top_parts} />
            ) : null}
          </section>

          <section className="lg:rounded-2xl lg:border lg:border-border lg:bg-card lg:p-5">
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
                action={
                  <Button asChild>
                    <Link to="/parts/new">Add first part</Link>
                  </Button>
                }
              />
            ) : lowStock.length === 0 ? (
              <Notice tone="success" title="All stock levels are healthy" />
            ) : (
              <div className="space-y-2.5">
                {lowStock.slice(0, 5).map((part) => (
                  <Card key={part.id} className="flex items-center gap-3 p-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-warning-soft text-warning">
                      <AlertTriangle className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{part.name}</p>

                      <p className="text-xs text-muted-foreground">
                        {part.quantity === 0 ? "Out of stock" : `Only ${part.quantity} left`}
                      </p>
                    </div>

                    <Button size="sm" variant="secondary" asChild className="shrink-0">
                      <Link to="/parts/$id" params={{ id: part.id }}>
                        Manage
                      </Link>
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Eye;
  label: string;
  value: number;
}) {
  return (
    <Card className="flex flex-col items-center gap-0.5 p-2.5">
      <Icon className="h-3.5 w-3.5 text-primary" />

      <p className="text-base font-bold tabular-nums text-foreground">{value}</p>

      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </Card>
  );
}

function HeaderMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Eye;
  label: string;
  value: number;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl bg-primary-foreground/10 px-3 py-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-foreground/10">
        <Icon className="h-4 w-4" />
      </span>

      <div className="min-w-0">
        <p className="text-base font-extrabold tabular-nums">{value}</p>

        <p className="truncate text-[10px] font-medium text-primary-foreground/75">{label}</p>
      </div>
    </div>
  );
}
