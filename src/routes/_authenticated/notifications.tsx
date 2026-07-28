import { createFileRoute } from "@tanstack/react-router";
import { BellOff, CheckCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { NotificationItem } from "@/components/NotificationItem";
import {
  useMarkAllNotifications,
  useNotifications,
  useUnreadCount,
} from "@/hooks/useNotifications";
import { requireShopOwner } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/notifications")({
  beforeLoad: requireShopOwner,
  head: () => ({
    meta: [
      { title: "Notifications — PartsPH" },
      { name: "description", content: "Stock alerts, new listings, and system messages." },
      { property: "og:title", content: "Notifications — PartsPH" },
      { property: "og:description", content: "Stock alerts, new listings, and system messages." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { data, isLoading } = useNotifications();
  const unread = useUnreadCount();
  const markAll = useMarkAllNotifications();

  return (
    <AppShell
      title="Notifications"
      alertCount={unread}
      right={
        unread > 0 ? (
          <Button size="sm" variant="ghost" onClick={() => markAll.mutate()} className="gap-1 text-xs">
            <CheckCheck className="h-3.5 w-3.5" /> Mark all
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-2 px-4 py-4">
        {isLoading ? (
          <>
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </>
        ) : !data || data.length === 0 ? (
          <EmptyState
            icon={<BellOff className="h-8 w-8" />}
            title="You're all caught up"
            description="New alerts will show up here."
          />
        ) : (
          data.map((n) => <NotificationItem key={n.id} n={n} />)
        )}
      </div>
    </AppShell>
  );
}