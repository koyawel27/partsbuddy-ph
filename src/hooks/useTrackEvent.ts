import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "./useAuth";

export type TrackableEvent =
  | "shop_view"
  | "part_view"
  | "search_appearance"
  | "direction_click"
  | "call_click"
  | "viber_click"
  | "favorite_added";

type Payload = {
  eventType: TrackableEvent;
  shopId?: string | null;
  partId?: string | null;
};

/** Fire-and-forget analytics logger. Never awaits, never surfaces errors. */
export function useTrackEvent() {
  const { user } = useSession();
  return useCallback(
    (p: Payload) => {
      if (!user) return;
      // fire and forget; ignore errors so UI is never blocked
      void supabase
        .from("analytics_events")
        .insert({
          event_type: p.eventType,
          shop_id: p.shopId ?? null,
          part_id: p.partId ?? null,
          viewer_id: user.id,
        } as never)
        .then(
          () => undefined,
          () => undefined,
        );
    },
    [user],
  );
}

/** Batch-insert search_appearance rows for the visible shops. */
export function useTrackSearchAppearances() {
  const { user } = useSession();
  return useCallback(
    (shopIds: string[]) => {
      if (!user || shopIds.length === 0) return;
      const unique = Array.from(new Set(shopIds));
      const rows = unique.map((id) => ({
        event_type: "search_appearance" as const,
        shop_id: id,
        viewer_id: user.id,
      }));
      void supabase
        .from("analytics_events")
        .insert(rows as never)
        .then(
          () => undefined,
          () => undefined,
        );
    },
    [user],
  );
}
