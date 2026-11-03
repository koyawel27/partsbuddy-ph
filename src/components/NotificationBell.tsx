import { useId, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Popover from "@radix-ui/react-popover";
import { Link } from "@tanstack/react-router";
import { Bell, BellOff, CheckCheck, ChevronRight, X } from "lucide-react";
import { toast } from "sonner";

import { NotificationGroups } from "@/components/NotificationGroups";
import type { NotificationAudience } from "@/components/NotificationItem";
import { Skeleton } from "@/components/ui/skeleton";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useMarkAllNotifications, useNotifications } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

type Props = {
  /** Decides where rows lead and which page "See all notifications" opens. */
  audience: NotificationAudience;
  className?: string;
  /**
   * `onDark` is for Primary Black bands: a plain white bell with a white count. `plain` is for
   * white header bars: a flat glyph with a neutral wash, like the nav items beside it. The
   * default (a white circle with a resting shadow) is for bells that sit on the page itself.
   */
  tone?: "default" | "onDark" | "plain";
};

const EMPTY_COPY: Record<NotificationAudience, string> = {
  customer: "New stock and Partrove updates will appear here.",
  shop_owner: "Low-stock alerts and Partrove updates will appear here.",
};

/**
 * The notification bell for both roles: a bottom sheet below 768px and a popover from 768px up.
 * One solid surface with a header (title, unread status, Mark all read), the grouped rows, and a
 * footer with "See all notifications". The panel content mounts only while it is open, and every
 * count and list reads the one shared notifications query.
 */
export function NotificationBell({ audience, className, tone = "default" }: Props) {
  // Phones get the sheet. The media query is read synchronously, so the first render is already
  // the right one and the trigger is never remounted when the width is known.
  const isMobile = useMediaQuery("(max-width: 767px)");
  const [open, setOpen] = useState(false);
  const titleId = useId();

  const notifications = useNotifications();
  const markAll = useMarkAllNotifications();

  const data = notifications.data ?? [];
  const unread = data.filter((notification) => !notification.is_read).length;
  const recent = data.slice(0, 8);
  const onDark = tone === "onDark";
  const isOwner = audience === "shop_owner";
  // The Owner header always sits on the page or the workspace ground; a Customer bell is flat only
  // when it sits in a white header bar.
  const flat = isOwner || tone === "plain";

  const trigger = (
    <button
      type="button"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      className={cn(
        "relative grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full transition-[background-color,transform] duration-(--duration-quick) ease-standard motion-safe:active:scale-95",
        onDark
          ? "text-primary-foreground hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          : flat
            ? // A plain glyph with a neutral wash, like the nav items beside it.
              "text-foreground hover:bg-foreground/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            : "bg-card text-foreground shadow-rest hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <Bell className="h-5 w-5" aria-hidden />

      {unread > 0 && (
        <span
          aria-hidden
          className={cn(
            "absolute grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold leading-none ring-2",
            flat && !onDark ? "right-0.5 top-0.5" : "-right-0.5 -top-0.5",
            // The unread count is a neutral count, never a status: Primary Black with white text
            // (16.5:1) on light grounds, inverted on the Primary Black band. Signal Yellow is not
            // used here (it is reserved for the logo tile, app icon and active map marker).
            onDark
              ? "bg-card text-foreground ring-primary"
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
          <h2
            id={titleId}
            className="text-[19px] font-title leading-tight tracking-tight text-foreground"
          >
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
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors duration-(--duration-quick) hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {notifications.isLoading ? (
          <div className="space-y-3 px-5 py-3" aria-hidden>
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-[68px]" />
            ))}
          </div>
        ) : notifications.isError ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center px-6 text-center">
            <BellOff className="h-7 w-7 text-muted-foreground" aria-hidden />

            <p className="mt-4 text-[15px] font-title">Notifications couldn't load</p>

            <button
              type="button"
              disabled={notifications.isFetching}
              onClick={() => notifications.refetch()}
              className="mt-3 min-h-11 rounded-field bg-primary-soft px-4 text-[13px] font-semibold text-primary transition-colors duration-(--duration-quick) hover:bg-primary-soft-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            >
              {notifications.isFetching ? "Trying again…" : "Try again"}
            </button>
          </div>
        ) : recent.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center px-6 text-center">
            <BellOff className="h-7 w-7 text-primary" aria-hidden />

            <p className="mt-4 text-[15px] font-title">You're all caught up</p>

            <p className="mt-1.5 max-w-[260px] text-meta leading-relaxed text-muted-foreground">
              {EMPTY_COPY[audience]}
            </p>
          </div>
        ) : (
          <NotificationGroups
            items={recent}
            audience={audience}
            compact
            headingLevel={3}
            headingClassName="px-5 pt-4"
            onNavigate={() => setOpen(false)}
          />
        )}
      </div>

      <div className="border-t border-border bg-card px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2 md:pb-2">
        {isOwner ? (
          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="flex min-h-12 w-full items-center justify-center gap-1 rounded-field px-4 text-[14px] font-semibold text-primary transition-colors duration-(--duration-quick) hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            See all notifications
            <ChevronRight aria-hidden className="h-4 w-4" />
          </Link>
        ) : (
          <Link
            to="/customer/notifications"
            onClick={() => setOpen(false)}
            className="flex min-h-12 w-full items-center justify-center gap-1 rounded-field px-4 text-[14px] font-semibold text-primary transition-colors duration-(--duration-quick) hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            See all notifications
            <ChevronRight aria-hidden className="h-4 w-4" />
          </Link>
        )}
      </div>
    </>
  );

  if (isMobile) {
    return (
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 ease-standard data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:duration-(--duration-base) data-[state=open]:duration-(--duration-sheet)" />

          <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[78dvh] flex-col overflow-hidden rounded-t-sheet bg-card shadow-sheet outline-none ease-standard data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom data-[state=closed]:duration-(--duration-base) data-[state=open]:duration-(--duration-sheet)">
            <Dialog.Title className="sr-only">Notifications</Dialog.Title>

            <Dialog.Description className="sr-only">
              Recent Partrove notifications and updates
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
          aria-labelledby={titleId}
          side="bottom"
          align="end"
          sideOffset={10}
          collisionPadding={16}
          className="z-50 flex max-h-[560px] w-[400px] max-w-[calc(100vw-2rem)] origin-(--radix-popover-content-transform-origin) flex-col overflow-hidden rounded-card bg-card shadow-sheet outline-none ease-standard duration-(--duration-quick) data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-1"
        >
          {panel}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
