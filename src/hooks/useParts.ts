import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Part = {
  id: string;
  shop_id: string;
  name: string;
  description: string | null;
  category: string;
  price: number;
  quantity: number;
  low_stock_threshold: number;
  condition: "new" | "used" | "refurbished";
  compatible_models: string[];
  brand: string | null;
  photo_urls: string[];
  is_available: boolean;
  created_at: string;
};

export function useShopParts(shopId: string | undefined) {
  return useQuery({
    queryKey: ["parts", shopId],
    enabled: !!shopId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("parts")
        .select("*")
        .eq("shop_id", shopId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Part[];
    },
  });
}

export function usePart(id: string | undefined, shopId: string | undefined) {
  return useQuery({
    queryKey: ["part", id, shopId],
    enabled: !!id && !!shopId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("parts")
        .select("*")
        .eq("id", id!)
        .eq("shop_id", shopId!)
        .maybeSingle();
      if (error) throw error;
      return data as Part | null;
    },
  });
}

export function useSavePart(shopId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: Partial<Part> & { id?: string }) => {
      if (!shopId) throw new Error("No shop");
      const { id, ...rest } = values;
      if (id) {
        const { data, error } = await supabase
          .from("parts")
          .update(rest)
          .eq("id", id)
          .eq("shop_id", shopId)
          .select()
          .single();
        if (error) throw error;
        return data as Part;
      }
      const { data, error } = await supabase
        .from("parts")
        .insert({ ...rest, shop_id: shopId } as never)
        .select()
        .single();
      if (error) throw error;
      return data as Part;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["parts"] });
      qc.invalidateQueries({ queryKey: ["part"] });
      qc.invalidateQueries({ queryKey: ["search-parts"] });
      qc.invalidateQueries({ queryKey: ["recent-parts"] });
      qc.invalidateQueries({ queryKey: ["nearby-shops"] });
      qc.invalidateQueries({ queryKey: ["shop"] });
      qc.invalidateQueries({ queryKey: ["my-shop"] });
    },
  });
}

export function useDeletePart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("parts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["parts"] });
      qc.invalidateQueries({ queryKey: ["search-parts"] });
      qc.invalidateQueries({ queryKey: ["recent-parts"] });
      qc.invalidateQueries({ queryKey: ["nearby-shops"] });
    },
  });
}

export function useUpdateQuantity(shopId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      if (!shopId) throw new Error("No shop");
      const { error } = await supabase
        .from("parts")
        .update({ quantity })
        .eq("id", id)
        .eq("shop_id", shopId);
      if (error) throw error;
    },
    onMutate: async ({ id, quantity }) => {
      await qc.cancelQueries({ queryKey: ["parts", shopId] });
      const prev = qc.getQueryData<Part[]>(["parts", shopId]);
      if (prev) {
        qc.setQueryData<Part[]>(
          ["parts", shopId],
          prev.map((p) => (
            p.id === id
              ? { ...p, quantity, is_available: quantity > 0 }
              : p
          )),
        );
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["parts", shopId], ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["parts", shopId] });
      qc.invalidateQueries({ queryKey: ["search-parts"] });
      qc.invalidateQueries({ queryKey: ["recent-parts"] });
      qc.invalidateQueries({ queryKey: ["nearby-shops"] });
    },
  });
}