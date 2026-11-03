import { Link } from "@tanstack/react-router";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronRight, ImageOff } from "lucide-react";

import { ActivityBarChart } from "@/components/ActivityBarChart";
import { AppShell } from "@/components/AppShell";
import { SignedImage } from "@/components/customer/SignedImage";
import { Notice } from "@/components/Notice";
import { PeriodSelector } from "@/components/PeriodSelector";
import { PhotoTile } from "@/components/system/PhotoTile";
import { StatusText } from "@/components/system/StatusText";
import { TrendIndicator } from "@/components/TrendIndicator";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { trendPct, type AnalyticsPeriod, type AnalyticsSummary } from "@/hooks/useAnalytics";
import { useEnterMotion } from "@/hooks/useEnterMotion";
import type { Part } from "@/hooks/useParts";
import { stockState } from "@/lib/stock-state";
import { cn } from "@/lib/utils";
import { CATEGORIES, formatPeso } from "@/lib/validation";

const PERIOD_NAME: Record<AnalyticsPeriod, string> = {
  "7d": "7 days",
  "30d": "30 days",
  "90d": "90 days",
};

type SeriesKey = "shop_views" | "part_views" | "search_impressions";

const SERIES: { key: SeriesKey; label: string }[] = [
  { key: "shop_views", label: "Shop views" },
  { key: "part_views", label: "Part views" },
  { key: "search_impressions", label: "Search impressions" },
];

/**
 * Insights at 1024px and up. Everything here is a count the product already records, shown as it
 * is: no rate, no score and no conclusion is drawn from them. Views and clicks are raw events
 * that can repeat a Rider, and search impressions are not logged consistently (docs E8), so the
 * page says so up front and speaks in counts ("12 part views"), never in "interest" or "demand".
 *
 * Activity (from the analytics summary) comes first, then the inventory (from the parts list).
 * What the shop should do about its stock lives on Today.
 */
export function DesktopInsights({
  period,
  onPeriodChange,
  analytics,
  analyticsPending,
  analyticsFailed,
  analyticsFetching,
  refetchAnalytics,
  parts,
  partsLoaded,
}: {
  period: AnalyticsPeriod;
  onPeriodChange: (period: AnalyticsPeriod) => void;
  analytics: AnalyticsSummary | undefined;
  analyticsPending: boolean;
  analyticsFailed: boolean;
  analyticsFetching: boolean;
  refetchAnalytics: () => void;
  parts: Part[];
  partsLoaded: boolean;
}) {
  const periodName = PERIOD_NAME[period];

  return (
    <AppShell title="Insights" right={<PeriodSelector value={period} onChange={onPeriodChange} />}>
      <div className="mx-auto w-full max-w-[84rem] px-4 pb-10 pt-1 md:px-6 lg:px-8">
        <p className="max-w-3xl text-meta text-muted-foreground">
          Raw counts of recorded activity. The same Customer can be counted more than once, and
          search impressions are not logged consistently.
        </p>

        {analyticsFailed ? (
          <Notice
            className="mt-5"
            tone="error"
            title="Performance couldn't load"
            description="Analytics are temporarily unavailable. Your shop and inventory are unaffected."
            action={
              <Button size="sm" disabled={analyticsFetching} onClick={() => refetchAnalytics()}>
                {analyticsFetching ? "Retrying…" : "Try again"}
              </Button>
            }
          />
        ) : analyticsPending || !analytics ? (
          <div className="mt-5 space-y-6">
            <Skeleton className="h-32 rounded-card" />

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
              <Skeleton className="h-[26rem] rounded-card" />
              <Skeleton className="h-[26rem] rounded-card" />
            </div>
          </div>
        ) : (
          <div className="mt-5 animate-content-in space-y-6">
            <ActivitySummary analytics={analytics} periodName={periodName} />

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
              <ActivityOverTime analytics={analytics} periodName={periodName} />
              <ContactBreakdown analytics={analytics} periodName={periodName} />
            </div>

            <MostViewedParts items={analytics.top_parts} periodName={periodName} />
          </div>
        )}

        {partsLoaded && <InventoryOverview parts={parts} />}
      </div>
    </AppShell>
  );
}

function Panel({
  title,
  description,
  children,
  className,
  id,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  id: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn("min-w-0 rounded-card bg-card p-5 shadow-rest lg:p-6", className)}
    >
      <h2 id={id} className="section-title">
        {title}
      </h2>

      {description && <p className="mt-0.5 text-meta text-muted-foreground">{description}</p>}

      <div className="mt-4">{children}</div>
    </section>
  );
}

function ActivitySummary({
  analytics,
  periodName,
}: {
  analytics: AnalyticsSummary;
  periodName: string;
}) {
  const contactClicks = analytics.call_clicks + analytics.viber_clicks + analytics.direction_clicks;

  const metrics: { label: string; value: number; trend: number | null }[] = [
    {
      label: "Shop views",
      value: analytics.total_views,
      trend: trendPct(analytics.total_views, analytics.total_views_prev),
    },
    {
      label: "Part views",
      value: analytics.part_views,
      trend: trendPct(analytics.part_views, analytics.part_views_prev),
    },
    {
      label: "Search impressions",
      value: analytics.search_appearances,
      trend: trendPct(analytics.search_appearances, analytics.search_appearances_prev),
    },
    {
      label: "Contact clicks",
      value: contactClicks,
      trend: trendPct(contactClicks, analytics.actions_prev),
    },
  ];

  return (
    <section
      aria-label={`Activity in the last ${periodName}`}
      className="rounded-card bg-card shadow-rest"
    >
      <dl className="grid grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="min-w-0 p-5 lg:p-6">
            <dt className="text-label text-muted-foreground">{metric.label}</dt>

            <dd className="mt-2">
              <span className="text-[30px] font-bold leading-none text-foreground">
                {metric.value.toLocaleString("en-PH")}
              </span>

              <span className="mt-2 flex flex-wrap items-center gap-x-2 text-[12px] text-muted-foreground">
                <TrendIndicator pct={metric.trend} />
                <span>vs previous {periodName}</span>
              </span>
            </dd>
          </div>
        ))}
      </dl>

      {metrics.every((metric) => metric.value === 0) && (
        <p className="px-5 pb-5 text-meta text-muted-foreground lg:px-6 lg:pb-6">
          No activity was recorded in the last {periodName}. Counts appear here as Customers view
          your shop and parts.
        </p>
      )}
    </section>
  );
}

function ActivityOverTime({
  analytics,
  periodName,
}: {
  analytics: AnalyticsSummary;
  periodName: string;
}) {
  const [seriesKey, setSeriesKey] = useState<SeriesKey>("shop_views");

  const series = SERIES.find((item) => item.key === seriesKey) ?? SERIES[0];

  const points = useMemo(
    () =>
      analytics.performance_series.map((point) => ({
        day: point.day,
        value: point[seriesKey],
      })),
    [analytics.performance_series, seriesKey],
  );

  const total = points.reduce((sum, point) => sum + point.value, 0);

  // Switching the series is a change in place: the chart dips and settles, with no remount.
  const chartRef = useRef<HTMLDivElement>(null);
  useEnterMotion(chartRef, seriesKey, { duration: 140, from: 0.35, skipFirst: true });

  return (
    <Panel
      id="activity-over-time"
      title="Activity by day"
      description={`${series.label} recorded each day over the last ${periodName}.`}
    >
      <div
        role="group"
        aria-label="Activity to chart"
        className="mb-4 inline-flex rounded-touch bg-surface-muted p-1"
      >
        {SERIES.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={seriesKey === item.key}
            onClick={() => setSeriesKey(item.key)}
            className={cn(
              "h-8 cursor-pointer whitespace-nowrap rounded-control px-3 text-[13px] font-semibold transition-colors duration-(--duration-quick) ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              seriesKey === item.key
                ? "bg-primary text-primary-foreground shadow-rest"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div ref={chartRef}>
        {total === 0 ? (
          <p className="rounded-card bg-surface-muted p-4 text-meta text-muted-foreground">
            No {series.label.toLowerCase()} were recorded in the last {periodName}.
          </p>
        ) : (
          <ActivityBarChart points={points} seriesLabel={series.label} />
        )}
      </div>
    </Panel>
  );
}

function ContactBreakdown({
  analytics,
  periodName,
}: {
  analytics: AnalyticsSummary;
  periodName: string;
}) {
  const rows = [
    { label: "Call", value: analytics.call_clicks },
    { label: "Viber", value: analytics.viber_clicks },
    { label: "Directions", value: analytics.direction_clicks },
  ];

  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const max = Math.max(...rows.map((row) => row.value), 1);

  return (
    <Panel
      id="contact-breakdown"
      title="Contact clicks"
      description={`Taps on your contact buttons in the last ${periodName}.`}
    >
      {total === 0 ? (
        <p className="rounded-card bg-surface-muted p-4 text-meta text-muted-foreground">
          No contact clicks were recorded in this period.
        </p>
      ) : (
        <ul className="space-y-4">
          {rows.map((row) => (
            <li key={row.label}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[14px] text-foreground">{row.label}</span>
                <span className="text-[15px] font-bold tabular-nums text-foreground">
                  {row.value.toLocaleString("en-PH")}
                </span>
              </div>

              <div className="mt-1.5 h-1.5 rounded-full bg-surface-muted" aria-hidden>
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${(row.value / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-border pt-4">
        <span className="text-[14px] text-foreground">Shop saves</span>
        <span className="text-[15px] font-bold tabular-nums text-foreground">
          {analytics.favorites_added.toLocaleString("en-PH")}
        </span>
      </div>
    </Panel>
  );
}

function MostViewedParts({
  items,
  periodName,
}: {
  items: AnalyticsSummary["top_parts"];
  periodName: string;
}) {
  const max = Math.max(...items.map((item) => item.views), 1);

  return (
    <Panel
      id="most-viewed"
      title="Most viewed parts"
      description={`Ranked by part views in the last ${periodName}.`}
    >
      {items.length === 0 ? (
        <p className="rounded-card bg-surface-muted p-4 text-meta text-muted-foreground">
          No part views yet. Your most viewed listings will appear here as Customers browse.
        </p>
      ) : (
        <ol className="-mx-2">
          {items.map((item, index) => (
            <li
              key={item.id}
              className="relative flex items-center gap-4 rounded-control px-2 py-2.5 transition-colors duration-(--duration-quick) hover:bg-hover"
            >
              <span className="w-5 shrink-0 text-center text-[14px] font-bold tabular-nums text-muted-foreground">
                {index + 1}
              </span>

              <PhotoTile className="h-10 w-10">
                <SignedImage
                  bucket="part-photos"
                  path={item.photo_urls?.[0]}
                  alt=""
                  className="h-10 w-10 object-cover"
                  fallbackClassName="h-10 w-10 bg-transparent"
                />
              </PhotoTile>

              <Link
                to="/parts/$id"
                params={{ id: item.id }}
                title={item.name}
                className="min-w-0 flex-1 truncate rounded-tag text-name-dense text-foreground after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:max-w-[22rem] md:basis-[22rem] md:flex-none"
              >
                {item.name}
              </Link>

              <div className="hidden min-w-0 flex-1 md:block" aria-hidden>
                <div className="h-1.5 rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(item.views / max) * 100}%` }}
                  />
                </div>
              </div>

              <span className="w-24 shrink-0 text-right text-[14px] tabular-nums text-muted-foreground">
                <span className="font-bold text-foreground">
                  {item.views.toLocaleString("en-PH")}
                </span>{" "}
                {item.views === 1 ? "view" : "views"}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

const CATEGORY_LABEL = new Map<string, string>(
  CATEGORIES.map((category) => [category.value, category.label]),
);

/**
 * How the stock is distributed. It is read from the parts list, so it is the shop's current
 * state, not a history: no trend is drawn because the product keeps no stock history.
 */
function InventoryOverview({ parts }: { parts: Part[] }) {
  const stats = useMemo(() => {
    const states = { in: 0, low: 0, out: 0 };
    const categories = new Map<string, number>();
    let value = 0;
    let noPhoto = 0;

    for (const part of parts) {
      states[stockState(part)] += 1;
      categories.set(part.category, (categories.get(part.category) ?? 0) + 1);
      value += Number(part.price) * part.quantity;

      if ((part.photo_urls?.length ?? 0) === 0) {
        noPhoto += 1;
      }
    }

    const byCategory = [...categories.entries()]
      .map(([category, count]) => ({
        category,
        label: CATEGORY_LABEL.get(category) ?? category,
        count,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

    return { states, byCategory, value, noPhoto };
  }, [parts]);

  const total = parts.length;
  const maxCategory = Math.max(...stats.byCategory.map((item) => item.count), 1);

  const segments: { key: "in" | "low" | "out"; label: string; tone: "ok" | "warn" | "bad" }[] = [
    { key: "in", label: "In stock", tone: "ok" },
    { key: "low", label: "Low stock", tone: "warn" },
    { key: "out", label: "Out of stock", tone: "bad" },
  ];

  const segmentColour = { in: "bg-success", low: "bg-warning", out: "bg-destructive" } as const;

  return (
    <section
      aria-labelledby="inventory-overview"
      className="mt-6 rounded-card bg-card p-5 shadow-rest lg:p-6"
    >
      <h2 id="inventory-overview" className="section-title">
        Inventory
      </h2>

      <p className="mt-0.5 text-meta text-muted-foreground">
        Your listings as they are now. Today lists what needs restocking.
      </p>

      {total === 0 ? (
        <p className="mt-4 rounded-card bg-surface-muted p-4 text-meta text-muted-foreground">
          No parts yet. Add a part to see how your stock is distributed.
        </p>
      ) : (
        <div className="mt-5 grid gap-8 xl:grid-cols-3 xl:gap-10">
          <div className="min-w-0">
            <h3 className="text-label text-muted-foreground">Stock status</h3>

            <p className="mt-2 text-[13px] text-muted-foreground">
              <span className="text-[24px] font-bold leading-none text-foreground">{total}</span>{" "}
              {total === 1 ? "part" : "parts"} listed
            </p>

            <div
              role="img"
              aria-label={`Stock status of ${total} ${total === 1 ? "part" : "parts"}: ${stats.states.in} in stock, ${stats.states.low} low, ${stats.states.out} out of stock.`}
              className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full"
            >
              {segments.map(
                (segment) =>
                  stats.states[segment.key] > 0 && (
                    <div
                      key={segment.key}
                      className={cn("h-full", segmentColour[segment.key])}
                      style={{ flexGrow: stats.states[segment.key], flexBasis: 0 }}
                    />
                  ),
              )}
            </div>

            <ul className="mt-3 space-y-0.5">
              {segments.map((segment) => (
                <li key={segment.key}>
                  <Link
                    to="/inventory"
                    search={{ filter: segment.key }}
                    className="flex h-10 items-center justify-between gap-3 rounded-control px-2 transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <StatusText tone={segment.tone} className="text-[14px]">
                      {segment.label}
                    </StatusText>

                    <span className="text-[14px] tabular-nums text-muted-foreground">
                      <span className="font-bold text-foreground">{stats.states[segment.key]}</span>
                      {" · "}
                      {Math.round((stats.states[segment.key] / total) * 100)}%
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="text-label text-muted-foreground">By category</h3>

            <ul className="mt-3 space-y-3">
              {stats.byCategory.map((item) => (
                <li key={item.category}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-[14px] capitalize text-foreground">
                      {item.label}
                    </span>

                    <span className="text-[14px] font-bold tabular-nums text-foreground">
                      {item.count}
                    </span>
                  </div>

                  <div className="mt-1.5 h-1.5 rounded-full bg-surface-muted" aria-hidden>
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(item.count / maxCategory) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="text-label text-muted-foreground">Value and listings</h3>

            <p className="mt-3 text-[26px] font-bold leading-none tabular-nums text-foreground">
              {formatPeso(stats.value)}
            </p>

            <p className="mt-2 text-meta text-muted-foreground">
              Price × quantity across your {total} {total === 1 ? "part" : "parts"}.
            </p>

            {stats.noPhoto > 0 && (
              <p className="mt-5 flex items-center gap-2 text-[14px] text-muted-foreground">
                <ImageOff className="h-4 w-4 shrink-0" aria-hidden />
                <span>
                  <span className="font-bold tabular-nums text-foreground">{stats.noPhoto}</span>{" "}
                  {stats.noPhoto === 1 ? "listing has" : "listings have"} no photo
                </span>
              </p>
            )}

            <Link
              to="/inventory"
              className="group mt-5 inline-flex items-center gap-1 rounded-tag text-[14px] font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Open Stock
              <ChevronRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
