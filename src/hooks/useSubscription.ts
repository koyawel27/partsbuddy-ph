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

export const PREMIUM_PRICE_PHP = 299;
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
      // TODO: replace with real Stripe Checkout Session in production.
      // For now we simulate a successful payment and record the local subscription.
      const now = new Date();
      const periodEnd = new Date(now.getTime() + 30 * 24 * 3600 * 1000).toISOString();
      const { error } = await supabase
        .from("subscriptions")
        .update({
          tier: "premium",
          status: "active",
          started_at: now.toISOString(),
          current_period_end: periodEnd,
          cancel_at_period_end: false,
        })
        .eq("shop_id", shopId);
      if (error) throw error;
      await supabase.from("notifications").insert({
        user_id: (await supabase.auth.getUser()).data.user!.id,
        type: "subscription",
        title: "Welcome to Premium!",
        body: "Your shop is now on the Premium plan. Enjoy unlimited listings and priority placement.",
      } as never);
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
      const { error } = await supabase
        .from("subscriptions")
        .update({ cancel_at_period_end: true })
        .eq("shop_id", shopId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subscription", shopId] }),
  });
}