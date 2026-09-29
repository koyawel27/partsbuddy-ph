import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Popover from "@radix-ui/react-popover";
import { Link } from "@tanstack/react-router";
import { Bell, BellOff, CheckCheck, X } from "lucide-react";
import { toast } from "sonner";
import { NotificationItem } from "@/components/NotificationItem";
import { useMarkAllNotifications, useNotifications } from "@/hooks/useNotifications";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

type Props = {
  tone?: "default" | "inverse";
  className?: string;
};

export function CustomerNotificationButton({ tone = "default", className }: Props) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const notifications = useNotifications();
  const markAll = useMarkAllNotifications();

  const data = notifications.data ?? [];
  const unread = data.filter((notification) => !notification.is_read).length;
  const recent = data.slice(0, 8);

  const trigger = (
    <button
      type="button"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      className={cn(
        "relative grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        tone === "inverse"
          ? "border border-white/15 bg-white/10 text-primary-foreground hover:bg-white/15 focus-visible:ring-white/70 focus-visible:ring-offset-primary"
          : "border border-border bg-card text-foreground shadow-[var(--shadow-card)] hover:bg-surface-muted focus-visible:ring-ring focus-visible:ring-offset-background",
        className,
      )}
    >
      <Bell className="h-[18px] w-[18px]" />

      {unread > 0 && (
        <span
          aria-hidden
          className={cn(
            "absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[9px] font-extrabold leading-none ring-2",
            tone === "inverse"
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
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4">
        <div className="min-w-0">
          <h2 className="text-[18px] font-extrabold tracking-tight text-foreground">
            Notifications
          </h2>

          <p className="mt-0.5 text-[12px] text-muted-foreground">
            {unread > 0
              ? `${unread} unread update${unread === 1 ? "" : "s"}`
              : "You're all caught up"}
          </p>
        </div>

        <button
          type="button"
          aria-label="Close notifications"
          onClick={() => setOpen(false)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {unread > 0 && !notifications.isError && (
        <div className="flex justify-end border-b border-border px-3 py-1.5">
          <button
            type="button"
            disabled={markAll.isPending}
            onClick={() =>
              markAll.mutate(undefined, {
                onError: () => toast.error("Couldn't mark notifications as read. Try again."),
              })
            }
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-[12px] font-bold text-primary transition-colors hover:bg-primary-soft disabled:opacity-60"
          >
            <CheckCheck className="h-4 w-4" />
            {markAll.isPending ? "Marking…" : "Mark all read"}
          </button>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {notifications.isLoading ? (
          <div className="space-y-2.5 p-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-[88px] animate-pulse rounded-2xl bg-muted/60" />
            ))}
          </div>
        ) : notifications.isError ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center px-6 text-center">
            <BellOff className="h-7 w-7 text-muted-foreground" />

            <p className="mt-4 text-[14px] font-bold">Notifications couldn't load</p>

            <button
              type="button"
              disabled={notifications.isFetching}
              onClick={() => notifications.refetch()}
              className="mt-3 min-h-9 rounded-lg px-3 text-[12px] font-bold text-primary hover:bg-primary-soft disabled:opacity-60"
            >
              {notifications.isFetching ? "Trying again…" : "Try again"}
            </button>
          </div>
        ) : recent.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center px-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-primary-soft">
              <BellOff className="h-5 w-5 text-primary" />
            </span>

            <p className="mt-4 text-[15px] font-extrabold">You're all caught up</p>

            <p className="mt-1.5 max-w-[260px] text-[12px] leading-relaxed text-muted-foreground">
              New stock and PartsPH updates will appear here.
            </p>
          </div>
        ) : (
          <div className="px-4">
            {recent.map((notification) => (
              <NotificationItem key={notification.id} n={notification} audience="customer" />
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-border bg-background px-4 pb-4 pt-3">
        <Link
          to="/customer/notifications"
          onClick={() => setOpen(false)}
          className="flex min-h-11 w-full items-center justify-center rounded-xl bg-primary-soft px-4 text-[13px] font-extrabold text-primary transition-colors hover:bg-primary-soft/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          See all notifications
        </Link>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />

          <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[78vh] flex-col overflow-hidden rounded-t-3xl border border-border bg-background shadow-2xl outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom">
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
          className="z-50 flex max-h-[520px] w-[390px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          {panel}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
