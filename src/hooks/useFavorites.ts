import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "./useAuth";

export type FavoriteShop = {
  id: string;
  shop_id: string;
  created_at: string;
  shops: {
    id: string;
    name: string;
    address: string;
    logo_url: string | null;
    latitude: number | null;
    longitude: number | null;
    is_verified: boolean;
  };
};

export function useFavorites() {
  const { user } = useSession();
  return useQuery({
    queryKey: ["favorites", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorites")
        .select(
          "id, shop_id, created_at, shops(id, name, address, logo_url, latitude, longitude, is_verified)",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as FavoriteShop[];
    },
  });
}

export function useFavoriteIds() {
  const { data } = useFavorites();
  return new Set((data ?? []).map((f) => f.shop_id));
}

export type ToggleFavoriteVariables = {
  shopId: string;
  isFav: boolean;
  optimisticFavorite?: FavoriteShop;
};

export function useToggleFavorite() {
  const qc = useQueryClient();
  const { user } = useSession();

  return useMutation({
    mutationFn: async ({ shopId, isFav }: ToggleFavoriteVariables) => {
      if (!user) throw new Error("Sign in required");
      if (isFav) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("shop_id", shopId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("favorites")
          .insert({ user_id: user.id, shop_id: shopId } as never);
        if (error) throw error;
      }
    },
    onMutate: async (variables) => {
      const queryKey = ["favorites", user?.id] as const;
      await qc.cancelQueries({ queryKey });

      const previous = qc.getQueryData<FavoriteShop[]>(queryKey);

      if (variables.isFav) {
        qc.setQueryData<FavoriteShop[]>(queryKey, (current) =>
          (current ?? []).filter((favorite) => favorite.shop_id !== variables.shopId),
        );
      } else if (variables.optimisticFavorite) {
        qc.setQueryData<FavoriteShop[]>(queryKey, (current) => [
          variables.optimisticFavorite!,
          ...(current ?? []).filter((favorite) => favorite.shop_id !== variables.shopId),
        ]);
      }

      return { queryKey, previous };
    },
    onError: (_error, _variables, context) => {
      if (!context) return;
      if (context.previous === undefined) {
        qc.removeQueries({ queryKey: context.queryKey, exact: true });
        return;
      }
      qc.setQueryData(context.queryKey, context.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["favorites"] }),
  });
}
