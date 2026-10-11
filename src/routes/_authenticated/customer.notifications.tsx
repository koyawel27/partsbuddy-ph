import { createFileRoute, useCanGoBack, useRouter } from "@tanstack/react-router";
import { BellOff, CheckCheck, ChevronLeft } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/EmptyState";
import { Notice } from "@/components/Notice";
import { NotificationItem } from "@/components/NotificationItem";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useMarkAllNotifications,
  useNotifications,
  useUnreadCount,
} from "@/hooks/useNotifications";
import { useScrolled } from "@/hooks/useScrolled";
import { groupNotifications } from "@/lib/notification-groups";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/customer/notifications")({
  head: () => ({
    meta: [
      {
        title: "Notifications — PartsPH",
      },
      {
        name: "description",
        content: "Rider stock alerts and PartsPH updates.",
      },
      {
        property: "og:title",
        content: "Notifications — PartsPH",
      },
      {
        property: "og:description",
        content: "Rider stock alerts and PartsPH updates.",
      },
      {
        name: "robots",
        content: "noindex",
      },
    ],
  }),

  component: CustomerNotifications,
});

function CustomerNotifications() {
  const router = useRouter();

  const canGoBack = useCanGoBack();

  const { data, isLoading, isError, error, refetch, isFetching } = useNotifications();

  const unread = useUnreadCount();

  const markAll = useMarkAllNotifications();

  const scrolled = useScrolled();

  function goBack() {
    if (canGoBack) {
      router.history.back();

      return;
    }

    router.navigate({
      to: "/customer/profile",
    });
  }

  if (isError) {
    console.error("[customer-notifications] query failed", error);
  }

  const items = data ?? [];
  const groups = groupNotifications(items);

  return (
    <div className="pb-8">
      {/* Phone: a sticky bar that gains a shadow once content scrolls under it. Desktop has its own nav. */}
      <header
        className={cn(
          "pt-safe sticky top-0 z-30 bg-background transition-shadow duration-(--duration-base) lg:static",
          scrolled && "shadow-topbar lg:shadow-none",
        )}
      >
        <div className="mx-auto flex min-h-14 max-w-[860px] items-center gap-1 px-2 md:px-4 lg:items-end lg:px-0 lg:pb-1 lg:pt-8">
          <button
            type="button"
            onClick={goBack}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            aria-label="Go back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1 py-2">
            <h1 className="text-[18px] font-title leading-tight tracking-tight lg:text-title">
              Notifications
            </h1>

            {!isError && !isLoading && items.length > 0 && (
              <p className="mt-0.5 flex items-center gap-1.5 text-meta text-muted-foreground">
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
          </div>

          {unread > 0 && !isError && (
            <Button
              type="button"
              variant="secondary"
              disabled={markAll.isPending}
              onClick={() =>
                markAll.mutate(undefined, {
                  onError: () => toast.error("Couldn't mark notifications as read. Try again."),
                })
              }
              className="mr-2 shrink-0 gap-1.5 px-3.5 lg:mr-0"
            >
              <CheckCheck />

              {markAll.isPending ? "Marking…" : "Mark all read"}
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[860px] px-4 py-3 md:px-6 lg:px-0 lg:py-5">
        {isError ? (
          <Notice
            tone="error"
            title="Notifications couldn't load"
            description="Your updates are still safe. Try loading them again."
            action={
              <Button
                type="button"
                variant="secondary"
                disabled={isFetching}
                onClick={() => refetch()}
              >
                {isFetching ? "Trying again…" : "Try again"}
              </Button>
            }
          />
        ) : isLoading ? (
          <div className="space-y-3" aria-hidden>
            {Array.from({
              length: 4,
            }).map((_, index) => (
              <Skeleton key={index} className="h-[92px] rounded-card" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<BellOff />}
            title="You're all caught up"
            description="New stock and PartsPH updates will appear here."
          />
        ) : (
          <div className="space-y-7">
            {groups.map((group) => (
              <section key={group.key} aria-label={group.label}>
                <h2 className="mb-1 flex items-center gap-2 px-4 text-label text-muted-foreground">
                  {group.key === "unread" && (
                    <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
                  )}
                  <span className={group.key === "unread" ? "text-primary" : undefined}>
                    {group.label}
                  </span>
                  <span className="tabular-nums text-foreground-tertiary">
                    {group.items.length}
                  </span>
                </h2>

                <div>
                  {group.items.map((notification) => (
                    <NotificationItem key={notification.id} n={notification} audience="customer" />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
