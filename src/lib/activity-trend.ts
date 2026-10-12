import type { AnalyticsSummary } from "@/hooks/useAnalytics";

/**
 * The three recorded activities on the Insights performance trend, with the same colour slots:
 * search impressions are slot 1, shop views slot 2 and part views slot 3 (docs/DESIGN_SYSTEM.md §2).
 * Colour follows the activity, so it is the same on every screen that shows it.
 */
export const TREND_SERIES = [
  { key: "shop_views", label: "Shop views", color: "var(--chart-2)" },
  { key: "part_views", label: "Part views", color: "var(--chart-3)" },
  { key: "search_impressions", label: "Search impressions", color: "var(--chart-1)" },
] as const;

export type TrendSeriesKey = (typeof TREND_SERIES)[number]["key"];

/** Raw totals for the period, from the same fields the Insights metric cards read. */
export function trendTotals(analytics: AnalyticsSummary): Record<TrendSeriesKey, number> {
  return {
    shop_views: analytics.total_views,
    part_views: analytics.part_views,
    search_impressions: analytics.search_appearances,
  };
}

const dayFormat = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric" });

export function dayLabel(day: string) {
  const date = new Date(`${String(day).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? String(day) : dayFormat.format(date);
}

/** A count from the analytics payload: anything that is not a finite, positive number is zero. */
export function safeCount(value: unknown) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** The chart's spoken summary, since the lines are not text. */
export function trendSummary(
  totals: Record<TrendSeriesKey, number>,
  periodName: string,
  points: AnalyticsSummary["performance_series"],
) {
  const first = points[0];
  const last = points[points.length - 1];

  const range = first && last ? ` from ${dayLabel(first.day)} to ${dayLabel(last.day)}` : "";

  return `Daily shop views, part views and search impressions over the last ${periodName}${range}. Totals: ${TREND_SERIES.map((series) => `${totals[series.key]} ${series.label.toLowerCase()}`).join(", ")}.`;
}
