import { useMemo } from "react";

import { cn } from "@/lib/utils";

export type ActivityPoint = { day: string; value: number };

const dayFormat = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric" });
const longDayFormat = new Intl.DateTimeFormat("en-PH", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

/** "2026-10-06" → a local date. Anything that is not a date gives null, never an exception. */
function parseDay(day: string) {
  const date = new Date(`${String(day).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function shortDay(day: string) {
  const date = parseDay(day);
  return date ? dayFormat.format(date) : String(day);
}

function longDay(day: string) {
  const date = parseDay(day);
  return date ? longDayFormat.format(date) : String(day);
}

/**
 * A y-axis for whole-number counts: 0 up to a "nice" top, in at most four steps. The axis always
 * starts at zero, so a column's height is its count and the scale cannot exaggerate a change.
 */
function scaleFor(max: number) {
  if (max <= 4) {
    const top = Math.max(1, max);
    return { top, ticks: Array.from({ length: top + 1 }, (_, i) => i) };
  }

  const raw = Math.ceil(max / 4);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * magnitude).find((candidate) => candidate >= raw) ?? raw;
  const top = Math.ceil(max / step) * step;

  return { top, ticks: Array.from({ length: top / step + 1 }, (_, i) => i * step) };
}

const PLOT_HEIGHT = 220;

/**
 * Daily counts of one recorded activity, as columns on a zero baseline.
 *
 * It is drawn from the data alone, as plain HTML and CSS: there is no measured container and no
 * chart library involved, so it cannot render empty because a size was not available. One series,
 * so one colour (petrol) and no legend. Columns are at most 24px wide with a 4px rounded top and a
 * gap between neighbours; the grid is a solid hairline. Each day's whole column is the hover
 * target. The chart has a text summary for assistive technology and a table view with the same
 * numbers, so nothing is only reachable by hovering.
 */
export function ActivityBarChart({
  points,
  seriesLabel,
}: {
  points: ActivityPoint[];
  seriesLabel: string;
}) {
  // Counts only: anything that is not a finite, non-negative number is treated as zero.
  const data = useMemo(
    () =>
      points.map((point) => {
        const value = Number(point.value);
        return {
          day: point.day,
          value: Number.isFinite(value) && value > 0 ? value : 0,
        };
      }),
    [points],
  );

  const total = data.reduce((sum, point) => sum + point.value, 0);
  const max = data.reduce((best, point) => Math.max(best, point.value), 0);
  const peak = data.reduce<ActivityPoint | null>(
    (best, point) => (best === null || point.value > best.value ? point : best),
    null,
  );
  const scale = scaleFor(max);

  // About eight date labels, whatever the period: all seven days, then every few days.
  const labelEvery = Math.max(1, Math.ceil(data.length / 8));

  const first = data[0];
  const last = data[data.length - 1];

  const summary =
    first && last && peak
      ? `${seriesLabel} per day from ${shortDay(first.day)} to ${shortDay(last.day)}. ${total} in total. The most in one day was ${peak.value} on ${shortDay(peak.day)}.`
      : `${seriesLabel} per day.`;

  return (
    <div>
      <div role="img" aria-label={summary} className="flex gap-2">
        <div className="relative w-9 shrink-0" style={{ height: PLOT_HEIGHT }} aria-hidden>
          {scale.ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2 text-[12px] leading-none tabular-nums text-muted-foreground"
              style={{ bottom: `${(tick / scale.top) * 100}%` }}
            >
              {tick.toLocaleString("en-PH")}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative" style={{ height: PLOT_HEIGHT }}>
            {scale.ticks.map((tick) => (
              <div
                key={tick}
                aria-hidden
                className="absolute inset-x-0 border-t border-border"
                style={{ bottom: `${(tick / scale.top) * 100}%` }}
              />
            ))}

            <div className="absolute inset-0 flex">
              {data.map((point, index) => {
                const pct = (point.value / scale.top) * 100;
                // Keep the readout inside the plot at both ends.
                const align =
                  index < data.length * 0.25
                    ? "left-0"
                    : index >= data.length * 0.75
                      ? "right-0"
                      : "left-1/2 -translate-x-1/2";

                return (
                  <div
                    key={`${point.day}-${index}`}
                    className="group relative flex min-w-0 flex-1 items-end justify-center rounded-tag transition-colors duration-(--duration-quick) hover:bg-hover"
                  >
                    <div
                      className="relative flex w-full justify-center"
                      style={{ height: `${pct}%` }}
                    >
                      {point.value > 0 && (
                        <div className="h-full min-h-[2px] w-[calc(100%-2px)] max-w-6 rounded-t-[4px] bg-primary transition-colors duration-(--duration-quick) group-hover:bg-primary-hover" />
                      )}

                      <div
                        className={cn(
                          "pointer-events-none absolute bottom-full z-10 mb-1.5 hidden whitespace-nowrap rounded-touch bg-popover px-3 py-2 shadow-sheet group-hover:block",
                          align,
                        )}
                      >
                        <p className="text-[12px] text-muted-foreground">{longDay(point.day)}</p>

                        <p className="mt-0.5 flex items-center gap-2 text-[13px] text-muted-foreground">
                          <span
                            className="h-0.5 w-3 shrink-0 rounded-full bg-primary"
                            aria-hidden
                          />
                          <span>
                            <span className="font-bold tabular-nums text-foreground">
                              {point.value.toLocaleString("en-PH")}
                            </span>{" "}
                            {seriesLabel.toLowerCase()}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2 flex" aria-hidden>
            {data.map((point, index) => (
              <div key={`${point.day}-${index}`} className="flex min-w-0 flex-1 justify-center">
                {index % labelEvery === 0 && (
                  <span className="whitespace-nowrap text-[12px] leading-none text-muted-foreground">
                    {shortDay(point.day)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <details className="group mt-4">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-tag text-[13px] font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">View as table</span>
          <span className="hidden group-open:inline">Hide table</span>
        </summary>

        <div className="mt-2 max-h-64 overflow-auto rounded-control bg-surface-muted/60">
          <table className="w-full text-[13px]">
            <caption className="sr-only">
              {seriesLabel} per day, with the date and the count for each day
            </caption>

            <thead>
              <tr className="text-left text-label text-muted-foreground">
                <th scope="col" className="px-3 py-2">
                  Day
                </th>
                <th scope="col" className="px-3 py-2 text-right">
                  {seriesLabel}
                </th>
              </tr>
            </thead>

            <tbody>
              {data.map((point, index) => (
                <tr key={`${point.day}-${index}`}>
                  <td className="px-3 py-1.5 text-foreground">{longDay(point.day)}</td>
                  <td className="px-3 py-1.5 text-right font-semibold tabular-nums text-foreground">
                    {point.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
