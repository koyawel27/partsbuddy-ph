import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Popover from "@radix-ui/react-popover";
import { Link } from "@tanstack/react-router";
import { Bell, BellOff, CheckCheck, ChevronRight, X } from "lucide-react";
import { toast } from "sonner";
import { NotificationItem } from "@/components/NotificationItem";
import { useMarkAllNotifications, useNotifications } from "@/hooks/useNotifications";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";
import { groupNotifications } from "@/lib/notification-groups";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  /** `onPetrol` is for the petrol header bars: a plain white bell with a white count. */
  tone?: "default" | "onPetrol";
};

export function CustomerNotificationButton({ className, tone = "default" }: Props) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const notifications = useNotifications();
  const markAll = useMarkAllNotifications();

  const data = notifications.data ?? [];
  const unread = data.filter((notification) => !notification.is_read).length;
  const recent = data.slice(0, 8);
  const groups = groupNotifications(recent);
  const onPetrol = tone === "onPetrol";

  const trigger = (
    <button
      type="button"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      className={cn(
        "relative grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full transition-[background-color,transform] duration-(--duration-quick) ease-standard motion-safe:active:scale-95",
        onPetrol
          ? "text-primary-foreground hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          : "bg-card text-foreground shadow-rest hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <Bell className="h-5 w-5" />

      {unread > 0 && (
        <span
          aria-hidden
          className={cn(
            "absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold leading-none ring-2",
            onPetrol
              ? "bg-card text-primary ring-primary"
              : "bg-primary text-primary-foreground ring-background",
          )}
        >
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </button>
  );

  const panel = (
    <>
      <div className="flex items-start justify-between gap-3 bg-card px-5 pb-4 pt-5">
        <div className="min-w-0">
          <h2 className="text-[19px] font-title leading-tight tracking-tight text-foreground">
            Notifications
          </h2>

          <p className="mt-1 flex items-center gap-1.5 text-meta text-muted-foreground">
            {unread > 0 ? (
              <>
                <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
                <span className="font-semibold text-primary">
                  {unread} unread update{unread === 1 ? "" : "s"}
                </span>
              </>
            ) : (
              "You're all caught up"
            )}
          </p>
        </div>

        <div className="-mr-1 flex shrink-0 items-center gap-1">
          {unread > 0 && !notifications.isError && (
            <button
              type="button"
              disabled={markAll.isPending}
              onClick={() =>
                markAll.mutate(undefined, {
                  onError: () => toast.error("Couldn't mark notifications as read. Try again."),
                })
              }
              className="inline-flex min-h-11 items-center gap-1.5 rounded-field bg-primary-soft px-3 text-[13px] font-semibold text-primary transition-colors duration-(--duration-quick) hover:bg-primary-soft-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 md:min-h-9"
            >
              <CheckCheck aria-hidden className="h-4 w-4" />
              {markAll.isPending ? "Marking…" : "Mark all read"}
            </button>
          )}

          {isMobile && (
            <button
              type="button"
              aria-label="Close notifications"
              onClick={() => setOpen(false)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {notifications.isLoading ? (
          <div className="space-y-3 px-5 py-3" aria-hidden>
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-[68px]" />
            ))}
          </div>
        ) : notifications.isError ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center px-6 text-center">
            <BellOff className="h-7 w-7 text-muted-foreground" />

            <p className="mt-4 text-[15px] font-title">Notifications couldn't load</p>

            <button
              type="button"
              disabled={notifications.isFetching}
              onClick={() => notifications.refetch()}
              className="mt-3 min-h-11 rounded-field bg-primary-soft px-4 text-[13px] font-semibold text-primary hover:bg-primary-soft-hover disabled:opacity-60"
            >
              {notifications.isFetching ? "Trying again…" : "Try again"}
            </button>
          </div>
        ) : recent.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center px-6 text-center">
            <BellOff className="h-7 w-7 text-primary" />

            <p className="mt-4 text-[15px] font-title">You're all caught up</p>

            <p className="mt-1.5 max-w-[260px] text-meta leading-relaxed text-muted-foreground">
              New stock and PartsPH updates will appear here.
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <section key={group.key} aria-label={group.label}>
              <h3 className="flex items-center gap-2 px-5 pb-1 pt-4 text-label text-muted-foreground">
                {group.key === "unread" && (
                  <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
                )}
                <span className={group.key === "unread" ? "text-primary" : undefined}>
                  {group.label}
                </span>
                <span className="tabular-nums text-foreground-tertiary">{group.items.length}</span>
              </h3>

              <div>
                {group.items.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    n={notification}
                    audience="customer"
                    compact
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      <div className="border-t border-border bg-card px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2 md:pb-2">
        <Link
          to="/customer/notifications"
          onClick={() => setOpen(false)}
          className="flex min-h-12 w-full items-center justify-center gap-1 rounded-field px-4 text-[14px] font-semibold text-primary transition-colors duration-(--duration-quick) hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          See all notifications
          <ChevronRight aria-hidden className="h-4 w-4" />
        </Link>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />

          <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[78dvh] flex-col overflow-hidden rounded-t-sheet bg-card shadow-sheet outline-none duration-(--duration-sheet) ease-standard data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom">
            <Dialog.Title className="sr-only">Notifications</Dialog.Title>

            <Dialog.Description className="sr-only">
              Recent PartsPH notifications and updates
            </Dialog.Description>

            {panel}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={10}
          collisionPadding={16}
          className="z-50 flex max-h-[560px] w-[400px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-card bg-card shadow-sheet outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          {panel}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
