import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const FEATURED_PRICE_PHP = 49;
export const FEATURED_DURATION_DAYS = 7;

export function usePartFeatured(partId: string | undefined) {
  return useQuery({
    queryKey: ["featured", partId],
    enabled: !!partId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("featured_listings")
        .select("*")
        .eq("part_id", partId!)
        .eq("is_active", true)
        .gt("ends_at", new Date().toISOString())
        .maybeSingle();
      if (error) throw error;
      return data as { id: string; part_id: string; shop_id: string; ends_at: string } | null;
    },
  });
}

export function useBoostPart(shopId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (partId: string) => {
      if (!shopId) throw new Error("No shop");

      const { data: ownedPart, error: partError } = await supabase
        .from("parts")
        .select("id")
        .eq("id", partId)
        .eq("shop_id", shopId)
        .maybeSingle();
      if (partError) throw partError;
      if (!ownedPart) throw new Error("Part does not belong to your shop.");

      // TODO: charge the boost fee via Stripe here in production.
      const endsAt = new Date(Date.now() + FEATURED_DURATION_DAYS * 24 * 3600 * 1000).toISOString();
      const { error } = await supabase.from("featured_listings").insert({
        part_id: partId,
        shop_id: shopId,
        ends_at: endsAt,
      } as never);
      if (error) throw error;
    },
    onSuccess: (_d, partId) => {
      qc.invalidateQueries({ queryKey: ["featured", partId] });
      qc.invalidateQueries({ queryKey: ["search-parts"] });
    },
  });
}
