import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { Notice } from "@/components/Notice";
import { PerformanceChart } from "@/components/PerformanceChart";
import { PeriodSelector } from "@/components/PeriodSelector";
import { TopPartsList } from "@/components/TopPartsList";
import { TrendIndicator } from "@/components/TrendIndicator";
import { DesktopInsights } from "@/components/owner/DesktopInsights";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { trendPct, useAnalytics, type AnalyticsPeriod } from "@/hooks/useAnalytics";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useShopParts } from "@/hooks/useParts";
import { useMyShop } from "@/hooks/useShop";
import { requireShopOwner } from "@/lib/route-guards";
import { formatPeso } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/insights")({
  beforeLoad: requireShopOwner,

  head: () => ({
    meta: [
      { title: "Insights — Partrove" },
      {
        name: "description",
        content: "Shop views, contact clicks and top parts for your shop.",
      },
      { property: "og:title", content: "Insights — Partrove" },
      {
        property: "og:description",
        content: "Shop views, contact clicks and top parts for your shop.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),

  component: Insights,
});

function Metric({ label, value, trend }: { label: string; value: number; trend?: number | null }) {
  return (
    <div className="min-w-0">
      <p className="text-label text-muted-foreground">{label}</p>

      <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <p className="text-[26px] font-bold leading-none tabular-nums text-foreground">{value}</p>

        {trend !== undefined && <TrendIndicator pct={trend} />}
      </div>
    </div>
  );
}

function Insights() {
  const {
    data: shop,
    isPending: shopPending,
    isError: shopError,
    refetch: refetchShop,
    isFetching: shopFetching,
  } = useMyShop();

  const [period, setPeriod] = useState<AnalyticsPeriod>("7d");

  const {
    data: analytics,
    isPending: analyticsPending,
    isError: analyticsError,
    failureCount: analyticsFailureCount,
    refetch: refetchAnalytics,
    isFetching: analyticsFetching,
  } = useAnalytics(shop?.id, period);

  const { data: parts = [], isSuccess: partsLoaded } = useShopParts(shop?.id);

  // One tree: desktop has its own layout; phones and tablets keep the single column below.
  const isDesktop = useIsDesktop();

  const inventoryValue = useMemo(
    () => parts.reduce((sum, part) => sum + Number(part.price) * part.quantity, 0),
    [parts],
  );

  const analyticsFailed = analyticsError || analyticsFailureCount > 0;

  const hasSeriesActivity =
    !!analytics &&
    analytics.performance_series.some(
      (point) => point.shop_views + point.part_views + point.search_impressions > 0,
    );

  const contactClicks = analytics
    ? analytics.call_clicks + analytics.viber_clicks + analytics.direction_clicks
    : 0;

  if (shopPending) {
    return (
      <AppShell title="Insights" showBack>
        <div className="mx-auto w-full max-w-[84rem] space-y-4 px-4 py-4 lg:px-8">
          <Skeleton className="h-11 w-60" />
          <Skeleton className="h-40 rounded-card" />
          <Skeleton className="h-72 rounded-card" />
        </div>
      </AppShell>
    );
  }

  if (shopError || !shop) {
    return (
      <AppShell title="Insights" showBack>
        <div className="mx-auto w-full max-w-[84rem] px-4 py-4 lg:px-8">
          <Notice
            tone={shopError ? "error" : "warning"}
            title={shopError ? "Couldn't load your shop" : "Shop setup required"}
            description={
              shopError
                ? "Your shop data couldn't be loaded. Check your connection and try again."
                : "Finish setting up your shop to see insights."
            }
            action={
              shopError ? (
                <Button size="sm" disabled={shopFetching} onClick={() => refetchShop()}>
                  {shopFetching ? "Retrying…" : "Try again"}
                </Button>
              ) : undefined
            }
          />
        </div>
      </AppShell>
    );
  }

  if (isDesktop) {
    return (
      <DesktopInsights
        period={period}
        onPeriodChange={setPeriod}
        analytics={analytics}
        analyticsPending={analyticsPending}
        analyticsFailed={analyticsFailed}
        analyticsFetching={analyticsFetching}
        refetchAnalytics={() => refetchAnalytics()}
        parts={parts}
        partsLoaded={partsLoaded}
      />
    );
  }

  return (
    <AppShell title="Insights" showBack>
      <div className="mx-auto w-full max-w-5xl px-4 pb-6 pt-2 md:px-6">
        <div className="no-scrollbar -mx-1 overflow-x-auto px-1">
          <PeriodSelector value={period} onChange={setPeriod} />
        </div>

        <p className="mt-3 text-meta text-muted-foreground">
          Raw counts of recorded activity. The same Customer can be counted more than once, and
          search impressions are not logged consistently.
        </p>

        {analyticsFailed ? (
          <Notice
            className="mt-4"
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
          <div className="mt-4 space-y-4">
            <Skeleton className="h-36 rounded-card" />
            <Skeleton className="h-72 rounded-card" />
          </div>
        ) : analytics ? (
          <div className="mt-4 animate-content-in space-y-5">
            <Card className="p-4 md:p-5">
              <h2 className="section-title">Activity</h2>

              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
                <Metric
                  label="Shop views"
                  value={analytics.total_views}
                  trend={trendPct(analytics.total_views, analytics.total_views_prev)}
                />

                <Metric
                  label="Part views"
                  value={analytics.part_views}
                  trend={trendPct(analytics.part_views, analytics.part_views_prev)}
                />

                <Metric
                  label="Search impressions"
                  value={analytics.search_appearances}
                  trend={trendPct(analytics.search_appearances, analytics.search_appearances_prev)}
                />

                <Metric
                  label="Contact clicks"
                  value={contactClicks}
                  trend={trendPct(contactClicks, analytics.actions_prev)}
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-border pt-5 md:grid-cols-4">
                <Metric label="Calls" value={analytics.call_clicks} />

                <Metric label="Viber" value={analytics.viber_clicks} />

                <Metric label="Directions" value={analytics.direction_clicks} />

                <Metric label="Saves" value={analytics.favorites_added} />
              </div>
            </Card>

            {hasSeriesActivity ? (
              <PerformanceChart data={analytics.performance_series} />
            ) : (
              <Card className="p-4 md:p-5">
                <h2 className="section-title">Performance trend</h2>

                <p className="mt-2 text-meta text-muted-foreground">
                  No shop views, part views or search impressions were recorded in this period. They
                  appear here once Customers find and open your shop.
                </p>
              </Card>
            )}

            <section>
              <h2 className="section-title mb-2.5">Top parts</h2>

              <TopPartsList items={analytics.top_parts} />
            </section>
          </div>
        ) : null}

        {partsLoaded && (
          <section className="mt-5">
            <Card className="p-4 md:p-5">
              <p className="text-label text-muted-foreground">Inventory value</p>

              <p className="mt-1 text-[26px] font-bold leading-none tabular-nums text-foreground">
                {formatPeso(inventoryValue)}
              </p>

              <p className="mt-2 text-meta text-muted-foreground">
                Price × quantity across your {parts.length} {parts.length === 1 ? "part" : "parts"}.
              </p>
            </Card>
          </section>
        )}
      </div>
    </AppShell>
  );
}
