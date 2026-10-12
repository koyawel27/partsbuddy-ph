import type { AnalyticsSummary } from "@/hooks/useAnalytics";
import { dayLabel, safeCount, TREND_SERIES } from "@/lib/activity-trend";
import { cn } from "@/lib/utils";

// Drawing units. The SVG stretches to its container; strokes keep their pixel width.
const W = 600;
const H = 100;
const PAD = 4;

/**
 * Daily counts of the three activities as lines on one shared zero-based axis, which is what the
 * Insights trend shows. It is drawn from the data alone as an SVG with a fixed viewBox, so it does
 * not depend on measuring its container. Colour is never the only cue: callers put a legend with
 * the words and the totals beside it.
 *
 * `compact` is a bare sparkline (no grid, no axis labels) for the phone card.
 */
export function ActivityTrendChart({
  points,
  summary,
  compact = false,
  className,
}: {
  points: AnalyticsSummary["performance_series"];
  /** Spoken description of the chart, since the lines are not text. */
  summary: string;
  compact?: boolean;
  className?: string;
}) {
  const n = points.length;
  const max = Math.max(
    1,
    ...TREND_SERIES.flatMap((series) => points.map((point) => safeCount(point[series.key]))),
  );

  const x = (index: number) => (n <= 1 ? W / 2 : (index / (n - 1)) * W);
  const y = (value: number) => H - PAD - (value / max) * (H - PAD * 2);

  const gridValues = compact ? [] : [0, max / 2, max];

  return (
    <div role="img" aria-label={summary} className={className}>
      <div className="flex gap-2">
        {!compact && (
          <div className="flex w-8 shrink-0 flex-col justify-between py-0.5 text-right" aria-hidden>
            <span className="text-[12px] leading-none tabular-nums text-muted-foreground">
              {Math.round(max).toLocaleString("en-PH")}
            </span>
            <span className="text-[12px] leading-none tabular-nums text-muted-foreground">0</span>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            aria-hidden
            className={cn("block w-full overflow-visible", compact ? "h-14" : "h-36")}
          >
            {gridValues.map((value) => (
              <line
                key={value}
                x1={0}
                x2={W}
                y1={y(value)}
                y2={y(value)}
                stroke="var(--border)"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}

            {TREND_SERIES.map((series) => (
              <polyline
                key={series.key}
                fill="none"
                stroke={series.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                points={points
                  .map((point, i) => `${x(i)},${y(safeCount(point[series.key]))}`)
                  .join(" ")}
              />
            ))}
          </svg>

          {!compact && n > 0 && (
            <div
              className="mt-2 flex justify-between text-[12px] leading-none text-muted-foreground"
              aria-hidden
            >
              <span>{dayLabel(points[0].day)}</span>
              <span>{dayLabel(points[n - 1].day)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** A short line key in the series colour: the legend mark for a line chart (a swatch is for fills). */
export function LineKey({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block h-0.5 w-4 shrink-0 rounded-full", className)}
      style={{ backgroundColor: color }}
    />
  );
}
