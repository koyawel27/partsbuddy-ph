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

function SkeletonRow() {
  return (
    <div className="flex min-h-[68px] items-start gap-3 rounded-2xl border border-border bg-card p-3.5">
      <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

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
          <Button
            size="sm"
            variant="outline"
            onClick={() => markAll.mutate()}
            className="h-9 shrink-0 gap-1.5 text-[13px]"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all
          </Button>
        ) : undefined
      }
    >
      <div className="px-4 py-4">
        {unread > 0 && (
          <p className="mb-3 text-[13px] font-medium text-muted-foreground">
            {unread} unread {unread === 1 ? "notification" : "notifications"}
          </p>
        )}
        <div className="space-y-2.5">
          {isLoading ? (
            <>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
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
      </div>
    </AppShell>
  );
}
