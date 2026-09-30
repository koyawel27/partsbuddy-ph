import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type AnalyticsPeriod = "7d" | "30d" | "90d";

export type TopPart = { id: string; name: string; photo_urls: string[]; views: number };

export type AnalyticsSummary = {
  total_views: number;
  total_views_prev: number;
  part_views: number;
  part_views_prev: number;
  search_appearances: number;
  search_appearances_prev: number;
  direction_clicks: number;
  call_clicks: number;
  viber_clicks: number;
  favorites_added: number;
  actions_prev: number;
  top_parts: TopPart[];
  performance_series: {
    day: string;
    shop_views: number;
    part_views: number;
    search_impressions: number;
  }[];
  period_start: string;
  period_end: string;
};

export function useAnalytics(shopId: string | undefined, period: AnalyticsPeriod) {
  return useQuery({
    queryKey: ["analytics", shopId, period],
    enabled: !!shopId,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await (
        supabase.rpc as unknown as (
          fn: string,
          a: Record<string, unknown>,
        ) => Promise<{ data: AnalyticsSummary | null; error: unknown }>
      )("get_shop_analytics", { p_shop_id: shopId, p_period: period });
      if (error) throw error;
      return data as AnalyticsSummary;
    },
  });
}

export function trendPct(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}
