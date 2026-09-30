import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Subscription = {
  id: string;
  shop_id: string;
  tier: "free" | "premium";
  status: "active" | "cancelled" | "expired" | "past_due";
  started_at: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
};

export const PREMIUM_PRICE_PHP = 249;
export const FREE_PART_LIMIT = 50;

export function useSubscription(shopId: string | undefined) {
  return useQuery({
    queryKey: ["subscription", shopId],
    enabled: !!shopId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("shop_id", shopId!)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as Subscription) ?? null;
    },
  });
}

export function useUpgrade(shopId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!shopId) throw new Error("No shop");
      // Demo-only upgrade via server-side RPC. No payment is collected.
      const { error } = await supabase.rpc("simulate_demo_premium_upgrade");
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subscription", shopId] });
      qc.invalidateQueries({ queryKey: ["shop"] });
    },
  });
}

export function useCancelSubscription(shopId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!shopId) throw new Error("No shop");
      const { error } = await supabase.rpc("simulate_demo_cancel_subscription");
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subscription", shopId] }),
  });
}
