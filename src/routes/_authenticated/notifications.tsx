import { createFileRoute, Link } from "@tanstack/react-router";
import { BellOff, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { Notice } from "@/components/Notice";
import { NotificationGroups } from "@/components/NotificationGroups";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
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
      { title: "Notifications — Partrove" },
      { name: "description", content: "Stock alerts, new listings, and system messages." },
      { property: "og:title", content: "Notifications — Partrove" },
      { property: "og:description", content: "Stock alerts, new listings, and system messages." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NotificationsPage,
});

function SkeletonRow() {
  return (
    <div className="flex min-h-[68px] items-start gap-3 px-4 py-3.5">
      <Skeleton className="h-6 w-6 shrink-0" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  );
}

function NotificationsPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useNotifications();
  const unread = useUnreadCount();
  const markAll = useMarkAllNotifications();

  if (isError) console.error("[notifications] query failed", error);

  const items = data ?? [];
  const hasItems = !isError && !isLoading && items.length > 0;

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
            <CheckCheck aria-hidden /> {markAll.isPending ? "Marking…" : "Mark all read"}
          </Button>
        ) : undefined
      }
    >
      <div className="mx-auto w-full max-w-3xl pb-6 pt-1 lg:max-w-[84rem] lg:px-8 lg:pb-10">
        <div className="lg:max-w-3xl">
          {hasItems && (
            <p className="mb-2 flex items-center gap-1.5 px-4 text-meta text-muted-foreground lg:px-0">
              {unread > 0 ? (
                <>
                  <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
                  <span className="font-semibold text-primary">{unread} unread</span>
                </>
              ) : (
                "All caught up"
              )}
            </p>
          )}

          {isError ? (
            <div className="px-4 lg:px-0">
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
            </div>
          ) : isLoading ? (
            <div aria-hidden className="lg:rounded-card lg:bg-card lg:py-2 lg:shadow-rest">
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </div>
          ) : items.length === 0 ? (
            <div className="px-4 lg:px-0">
              <EmptyState
                illustration
                icon={<BellOff />}
                title="You're all caught up"
                description="Low-stock alerts and Partrove updates will appear here."
              />
            </div>
          ) : (
            // Rows sit directly on the page on phones and tablets. On the neutral desktop ground
            // they share one white panel, the way every other Owner list does.
            <div className="lg:overflow-hidden lg:rounded-card lg:bg-card lg:shadow-rest">
              <NotificationGroups
                items={items}
                audience="shop_owner"
                className="space-y-6 lg:space-y-0 lg:py-2"
                headingClassName="lg:pt-3"
              />
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
