import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Shop } from "./useShop";
import type { Part } from "./useParts";
import type { OperatingHours } from "@/lib/shop-hours";

export function usePublicShop(shopId: string | undefined) {
  return useQuery({
    queryKey: ["public-shop", shopId],
    enabled: !!shopId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shops")
        .select("*")
        .eq("id", shopId!)
        .eq("is_active", true)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as Shop) ?? null;
    },
  });
}

export function usePublicShopParts(shopId: string | undefined) {
  return useQuery({
    queryKey: ["public-shop-parts", shopId],
    enabled: !!shopId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("parts")
        .select("*")
        .eq("shop_id", shopId!)
        .eq("is_available", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Part[];
    },
  });
}

export function usePublicPart(partId: string | undefined) {
  return useQuery({
    queryKey: ["public-part", partId],
    enabled: !!partId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("parts")
        .select(
          "*, shops(id, name, address, phone, viber_number, latitude, longitude, logo_url, is_verified, operating_hours)",
        )
        .eq("id", partId!)
        .maybeSingle();
      if (error) throw error;
      return data as
        | (Part & {
            shops: {
              id: string;
              name: string;
              address: string;
              phone: string | null;
              viber_number: string | null;
              latitude: number | null;
              longitude: number | null;
              logo_url: string | null;
              is_verified: boolean;
              operating_hours: OperatingHours | null;
            };
          })
        | null;
    },
  });
}
