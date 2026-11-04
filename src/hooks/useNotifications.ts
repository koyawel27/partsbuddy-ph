import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "./useAuth";

export type NotificationType = "low_stock" | "new_stock" | "subscription" | "promotion" | "system";

export type NotificationRow = {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  is_read: boolean;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

// A single realtime channel per user, shared by every mounted hook instance.
// Multiple channels on the same topic make supabase-js throw
// "cannot add `postgres_changes` callbacks ... after `subscribe()`".
type Entry = { channel: RealtimeChannel; count: number; listeners: Set<() => void> };
const channels = new Map<string, Entry>();

function subscribeToNotifications(userId: string, onChange: () => void) {
  let entry = channels.get(userId);
  if (!entry) {
    const listeners = new Set<() => void>();
    const channel = supabase
      .channel(`notifications-${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        () => listeners.forEach((fn) => fn()),
      )
      .subscribe();
    entry = { channel, count: 0, listeners };
    channels.set(userId, entry);
  }
  entry.count += 1;
  entry.listeners.add(onChange);
  const current = entry;
  return () => {
    current.listeners.delete(onChange);
    current.count -= 1;
    if (current.count <= 0) {
      channels.delete(userId);
      supabase.removeChannel(current.channel);
    }
  };
}

export function useNotifications() {
  const { user } = useSession();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["notifications", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data ?? []).map((n) => ({
        ...n,
        metadata: (n.metadata ?? {}) as Record<string, unknown>,
      })) as NotificationRow[];
    },
    refetchInterval: 60_000,
  });

  useEffect(() => {
    if (!user) return;
    return subscribeToNotifications(user.id, () => {
      qc.invalidateQueries({ queryKey: ["notifications", user.id] });
    });
  }, [user, qc]);

  return query;
}

export function useUnreadCount() {
  const { data } = useNotifications();
  return (data ?? []).filter((n) => !n.is_read).length;
}

export function useMarkNotification() {
  const qc = useQueryClient();
  const { user } = useSession();
  return useMutation({
    mutationFn: async ({ id, isRead }: { id: string; isRead: boolean }) => {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: isRead })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications", user?.id] }),
  });
}

export function useMarkAllNotifications() {
  const qc = useQueryClient();
  const { user } = useSession();
  return useMutation({
    mutationFn: async () => {
      if (!user) return;
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", user.id)
        .eq("is_read", false);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications", user?.id] }),
  });
}
