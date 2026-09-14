import { createFileRoute, useCanGoBack, useRouter } from "@tanstack/react-router";
import { BellOff, CheckCheck, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/Notice";
import { NotificationItem } from "@/components/NotificationItem";
import {
  useMarkAllNotifications,
  useNotifications,
  useUnreadCount,
} from "@/hooks/useNotifications";

export const Route = createFileRoute("/_authenticated/customer/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — PartsPH" },
      { name: "description", content: "Rider stock alerts and PartsPH updates." },
      { property: "og:title", content: "Notifications — PartsPH" },
      { property: "og:description", content: "Rider stock alerts and PartsPH updates." },
      { name: "robots", content: "noindex" },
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

  function goBack() {
    if (canGoBack) {
      router.history.back();
      return;
    }
    router.navigate({ to: "/customer/profile" });
  }

  if (isError) console.error("[customer-notifications] query failed", error);

  return (
    <div className="flex flex-col pb-6">
      <header className="border-b border-border bg-card px-4 pb-4 pt-5">
        <button
          type="button"
          onClick={goBack}
          className="mb-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg pr-2 text-[12px] font-bold text-primary transition-colors hover:bg-primary-soft/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Go back"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </button>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">Rider updates</p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">Notifications</h1>
            <p className="mt-1 text-[12px] text-muted-foreground">
              New stock and account updates appear here.
            </p>
          </div>
          {unread > 0 && !isError && (
            <span className="shrink-0 text-[11px] font-bold text-primary">
              {unread} unread
            </span>
          )}
        </div>
      </header>

      <div className="px-4 py-4">
        {unread > 0 && !isError && (
          <div className="mb-3 flex justify-end">
            <Button
              type="button"
              variant="ghost"
              disabled={markAll.isPending}
              onClick={() =>
                markAll.mutate(undefined, {
                  onError: () => toast.error("Couldn't mark notifications as read. Try again."),
                })
              }
              className="min-h-10 gap-1.5 px-2 text-[12px] font-bold text-primary"
            >
              <CheckCheck className="h-4 w-4" />
              {markAll.isPending ? "Marking…" : "Mark all read"}
            </Button>
          </div>
        )}

        {isError ? (
          <Notice
            tone="error"
            title="Notifications couldn't load"
            description="Your updates are still safe. Try loading them again."
            action={
              <Button
                type="button"
                size="sm"
                disabled={isFetching}
                onClick={() => refetch()}
              >
                {isFetching ? "Trying again…" : "Try again"}
              </Button>
            }
          />
        ) : isLoading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-[92px] animate-pulse rounded-2xl border border-border bg-muted/60"
              />
            ))}
          </div>
        ) : !data || data.length === 0 ? (
          <div className="flex min-h-[340px] flex-col items-center justify-center px-5 text-center">
            <div className="relative grid h-20 w-20 place-items-center">
              <span aria-hidden className="absolute inset-0 rounded-full border border-primary/15" />
              <span aria-hidden className="absolute inset-3 rounded-full bg-primary-soft" />
              <BellOff className="relative h-7 w-7 text-primary" />
            </div>
            <h2 className="mt-5 text-[18px] font-extrabold">You're all caught up</h2>
            <p className="mt-2 max-w-[290px] text-[13px] leading-relaxed text-muted-foreground">
              New stock and PartsPH updates will appear here.
            </p>
          </div>
        ) : (
          <div className="border-t border-border">
            {data.map((n) => (
              <NotificationItem key={n.id} n={n} audience="customer" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
