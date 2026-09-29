import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type SearchRow = {
  part_id: string;
  part_name: string;
  part_description: string | null;
  part_category: string;
  part_price: number;
  part_quantity: number;
  part_condition: "new" | "used" | "refurbished";
  part_brand: string | null;
  part_photo_urls: string[];
  part_compatible_models: string[];
  part_created_at: string;
  shop_id: string;
  shop_name: string;
  shop_address: string;
  shop_phone: string | null;
  shop_viber_number: string | null;
  shop_latitude: number | null;
  shop_longitude: number | null;
  shop_logo_url: string | null;
  shop_is_verified: boolean;
  distance_km: number | null;
  is_featured?: boolean;
  shop_tier?: string | null;
};

export type SearchParams = {
  query?: string;
  lat?: number | null;
  lng?: number | null;
  radiusKm?: number;
  category?: string | null;
  condition?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  sortBy?: "nearest" | "price_asc" | "price_desc" | "newest";
  pageSize?: number;
  enabled?: boolean;
};

async function fetchPage(p: SearchParams & { page: number }): Promise<SearchRow[]> {
  const args = {
    search_query: p.query || undefined,
    user_lat: p.lat ?? undefined,
    user_lng: p.lng ?? undefined,
    radius_km: p.radiusKm ?? 25,
    category_filter: p.category || undefined,
    condition_filter: p.condition || undefined,
    min_price: p.minPrice ?? undefined,
    max_price: p.maxPrice ?? undefined,
    sort_by: p.sortBy ?? (p.lat && p.lng ? "nearest" : "newest"),
    page_number: p.page,
    page_size: p.pageSize ?? 20,
  };
  // RPC not in generated types until schema types regenerate — cast to unknown.
  const { data, error } = await (
    supabase.rpc as unknown as (
      fn: string,
      a: unknown,
    ) => Promise<{ data: SearchRow[] | null; error: unknown }>
  )("search_parts_nearby", args);
  if (error) throw error;
  return (data ?? []) as SearchRow[];
}

export function useSearchParts(params: SearchParams) {
  const pageSize = params.pageSize ?? 20;
  return useInfiniteQuery({
    queryKey: ["search-parts", params],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => fetchPage({ ...params, page: pageParam as number }),
    getNextPageParam: (last, all) => (last.length < pageSize ? undefined : all.length + 1),
    placeholderData: (previousData) => previousData,
    staleTime: 2 * 60_000,
    enabled: params.enabled ?? true,
  });
}

export function useRecentParts(lat: number | null, lng: number | null) {
  return useQuery({
    queryKey: ["recent-parts", lat, lng],
    queryFn: () => fetchPage({ lat, lng, radiusKm: 50, sortBy: "newest", page: 1, pageSize: 12 }),
    staleTime: 2 * 60_000,
  });
}

export function useNearbyShops(lat: number | null, lng: number | null) {
  return useQuery({
    queryKey: ["nearby-shops", lat, lng],
    queryFn: async () => {
      const rows = await fetchPage({
        lat,
        lng,
        radiusKm: 25,
        sortBy: "nearest",
        page: 1,
        pageSize: 60,
      });
      const seen = new Map<string, SearchRow & { part_count: number }>();
      for (const r of rows) {
        const existing = seen.get(r.shop_id);
        if (existing) existing.part_count += 1;
        else seen.set(r.shop_id, { ...r, part_count: 1 });
      }
      return Array.from(seen.values()).slice(0, 12);
    },
    staleTime: 2 * 60_000,
  });
}
