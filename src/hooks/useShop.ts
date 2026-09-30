import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

import { useSession } from "./useAuth";

export type Shop = {
  id: string;
  owner_id: string;

  name: string;
  description: string | null;

  address: string;

  latitude: number | null;
  longitude: number | null;

  phone: string | null;
  viber_number: string | null;
  facebook_url: string | null;

  operating_hours: Record<
    string,
    {
      closed: boolean;
      open: string;
      close: string;
    }
  >;

  logo_url: string | null;

  is_verified: boolean;
  is_active: boolean;

  subscription_tier: "free" | "premium";
};

export function useMyShop() {
  const { user } = useSession();

  return useQuery({
    queryKey: ["shop", "mine", user?.id],

    enabled: !!user,

    queryFn: async () => {
      const { data, error } = await supabase
        .from("shops")
        .select("*")
        .eq("owner_id", user!.id)
        .maybeSingle();

      if (error) {
        throw error;
      }

      return (data as unknown as Shop) ?? null;
    },
  });
}

export function useUpsertShop() {
  const qc = useQueryClient();
  const { user } = useSession();

  return useMutation({
    mutationFn: async (
      values: Partial<Shop> & {
        name: string;
        address: string;
      },
    ) => {
      if (!user) {
        throw new Error("Not signed in");
      }

      const payload = {
        ...values,
        owner_id: user.id,
      };

      const { data, error } = await supabase
        .from("shops")
        .upsert(payload as never, {
          onConflict: "owner_id",
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data as unknown as Shop;
    },

    onSuccess: () => {
      for (const key of [
        ["shop"],
        ["my-shop"],
        ["public-shop"],
        ["search-parts"],
        ["nearby-shops"],
        ["recent-parts"],
      ]) {
        qc.invalidateQueries({
          queryKey: key,
        });
      }
    },
  });
}
