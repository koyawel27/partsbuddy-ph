import { createFileRoute, Link } from "@tanstack/react-router";
import { BellOff, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Notice } from "@/components/Notice";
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
    <div className="flex min-h-[68px] items-start gap-3 rounded-card bg-card p-3.5 shadow-rest">
      <Skeleton className="h-6 w-6 shrink-0" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

function NotificationsPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useNotifications();
  const unread = useUnreadCount();
  const markAll = useMarkAllNotifications();

  if (isError) console.error("[notifications] query failed", error);

  return (
    <AppShell
      title="Notifications"
      right={
        unread > 0 && !isError ? (
          <Button
            variant="secondary"
            disabled={markAll.isPending}
            onClick={() =>
              markAll.mutate(undefined, {
                onError: () => toast.error("Couldn't mark notifications as read. Try again."),
              })
            }
            className="shrink-0 gap-1.5"
          >
            <CheckCheck className="h-3.5 w-3.5" /> {markAll.isPending ? "Marking…" : "Mark all"}
          </Button>
        ) : undefined
      }
    >
      <div className="mx-auto w-full max-w-3xl px-4 pb-6 pt-2 md:px-6 lg:max-w-[84rem] lg:px-8 lg:pb-10">
        <div className="lg:max-w-3xl">
          {unread > 0 && !isError && (
            <p className="mb-3 text-[13px] font-medium text-muted-foreground">
              {unread} unread {unread === 1 ? "notification" : "notifications"}
            </p>
          )}
          <div className="space-y-2.5">
            {isError ? (
              <Notice
                tone="error"
                title="Notifications couldn't load"
                description="Check your connection and try again."
                action={
                  <>
                    <Button size="sm" disabled={isFetching} onClick={() => refetch()}>
                      {isFetching ? "Retrying…" : "Try again"}
                    </Button>
                    <Button size="sm" variant="secondary" asChild>
                      <Link to="/settings">Back to Settings</Link>
                    </Button>
                  </>
                }
              />
            ) : isLoading ? (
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
      </div>
    </AppShell>
  );
}
