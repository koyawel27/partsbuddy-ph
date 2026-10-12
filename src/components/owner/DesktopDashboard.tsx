import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Box,
  DollarSign,
  Heart,
  MapPinOff,
  MousePointerClick,
  Phone,
  TrendingUp,
} from "lucide-react";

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

import { useAnalytics, type AnalyticsPeriod } from "@/hooks/useAnalytics";
import type { Part } from "@/hooks/useParts";
import type { Shop } from "@/hooks/useShop";
import { FREE_PART_LIMIT } from "@/hooks/useSubscription";
import { formatPeso } from "@/lib/validation";

/**
 * The Owner dashboard at 1024px and up. This is the desktop layout as it was before the
 * phone and tablet redesign; it is restructured in Phase 5. Phones and tablets use TodayView,
 * which reads no analytics.
 */
export function DesktopDashboard({
  shop,
  parts,
  partsPending,
  partsFailed,
  partsFetching,
  refetchParts,
  tier,
  logo,
}: {
  shop: Shop;
  parts: Part[];
  partsPending: boolean;
  partsFailed: boolean;
  partsFetching: boolean;
  refetchParts: () => void;
  tier: "free" | "premium";
  logo: string | null;
}) {
  const [period, setPeriod] = useState<AnalyticsPeriod>("7d");

  const {
    data: analytics,
    isPending: analyticsPending,
    isError: analyticsError,
    failureCount: analyticsFailureCount,
    refetch: refetchAnalytics,
    isFetching: analyticsFetching,
  } = useAnalytics(shop.id, period);

  const analyticsFailed = analyticsError || analyticsFailureCount > 0;

  const stats = useMemo(() => {
    const total = parts.length;

    // Same definitions as Stock: low is above zero and at or below the threshold.
    const low = parts.filter(
      (part) => part.quantity > 0 && part.quantity <= part.low_stock_threshold,
    ).length;

    const value = parts.reduce((sum, part) => sum + Number(part.price) * part.quantity, 0);

    return { total, low, value };
  }, [parts]);

  const lowStock = parts.filter((part) => part.quantity <= part.low_stock_threshold);

  const availableCount = parts.filter((part) => part.is_available && part.quantity > 0).length;

  const notDiscoverable = !partsPending && !partsFailed && availableCount === 0;

  const contactClicks = analytics
    ? analytics.call_clicks + analytics.viber_clicks + analytics.direction_clicks
    : 0;

  return (
    <AppShell>
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto w-full max-w-[1440px] px-8 py-5">
          <div className="flex min-w-0 items-center gap-6">
            <div className="flex min-w-0 flex-1 items-center gap-3 lg:max-w-[340px]">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-primary-foreground/15 ring-1 ring-primary-foreground/25">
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
                  <h1 className="truncate text-2xl font-bold tracking-tight">
                    {shop.name ?? "Your shop"}
                  </h1>

                  {tier === "premium" && <PremiumCrown className="shrink-0" />}
                </div>
              </div>
            </div>

            <div className="grid min-w-0 flex-1 grid-cols-4 gap-3">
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

      <div className="mx-auto w-full max-w-[1440px] px-8 py-5">
        <section>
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
            <div className="grid grid-cols-3 gap-4">
              <Skeleton className="h-20 rounded-2xl" />
              <Skeleton className="h-20 rounded-2xl" />
              <Skeleton className="h-20 rounded-2xl" />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              <StatCard
                label="Inventory value"
                value={formatPeso(stats.value)}
                icon={DollarSign}
                tone="success"
              />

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
                <Button asChild size="sm" variant="secondary">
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
          <div className="flex items-center justify-between">
            <div className="flex min-w-0 items-center gap-2">
              <TrendingUp className="h-4 w-4 shrink-0 text-primary" />

              <div>
                <h2 className="section-title">Performance</h2>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  Rider activity and engagement with your shop.
                </p>
              </div>
            </div>

            <PeriodSelector value={period} onChange={setPeriod} />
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
            <div className="mt-4">
              <Skeleton className="h-[390px] rounded-2xl" />
            </div>
          ) : analytics ? (
            <div className="mt-4">
              <PerformanceChart data={analytics.performance_series} />
            </div>
          ) : null}
        </section>

        <div className="mt-7 grid gap-4 pb-8 lg:grid-cols-2">
          <section>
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

          <section>
            <h2 className="section-title mb-3">Low and out of stock</h2>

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
                    <AlertTriangle className="h-5 w-5 shrink-0 text-warning" aria-hidden />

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

function HeaderMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Heart;
  label: string;
  value: number;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl bg-primary-foreground/10 px-3 py-2.5">
      <Icon className="h-4 w-4 shrink-0" aria-hidden />

      <div className="min-w-0">
        <p className="text-base font-bold tabular-nums">{value}</p>

        <p className="truncate text-[10px] font-medium text-primary-foreground/75">{label}</p>
      </div>
    </div>
  );
}
