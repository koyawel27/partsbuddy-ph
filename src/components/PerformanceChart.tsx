import { useMemo } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "@/components/ui/card";

type PerformancePoint = {
  day: string;
  shop_views: number;
  part_views: number;
  search_impressions: number;
};

export function PerformanceChart({ data }: { data: PerformancePoint[] }) {
  const chartData = useMemo(
    () =>
      data.map((point) => ({
        ...point,
        label: new Intl.DateTimeFormat("en-PH", {
          month: "short",
          day: "numeric",
        }).format(new Date(`${point.day}T00:00:00`)),
      })),
    [data],
  );

  return (
    <Card className="p-4 lg:p-5">
      <div className="mb-5">
        <h3 className="text-sm font-bold text-foreground">Performance trend</h3>

        <p className="mt-1 text-xs text-muted-foreground">
          Daily Customer activity for the selected period.
        </p>
      </div>

      <div className="h-[280px] w-full lg:h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{
              top: 8,
              right: 12,
              left: -16,
              bottom: 0,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />

            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              minTickGap={24}
              tick={{
                fontSize: 11,
                fill: "var(--color-muted-foreground)",
              }}
            />

            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              width={42}
              tick={{
                fontSize: 11,
                fill: "var(--color-muted-foreground)",
              }}
            />

            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid var(--color-border)",
                background: "var(--color-card)",
                boxShadow: "var(--shadow-overlay)",
                fontSize: "12px",
              }}
            />

            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{
                fontSize: "11px",
                paddingTop: "12px",
              }}
            />

            <Line
              type="monotone"
              dataKey="search_impressions"
              name="Search impressions"
              stroke="var(--color-chart-1)"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4 }}
            />

            <Line
              type="monotone"
              dataKey="shop_views"
              name="Shop views"
              stroke="var(--color-chart-2)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />

            <Line
              type="monotone"
              dataKey="part_views"
              name="Part views"
              stroke="var(--color-chart-3)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
