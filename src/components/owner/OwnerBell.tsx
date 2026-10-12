import { Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";

import { useUnreadCount } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

/**
 * The Owner's notifications control in the phone and tablet header. It links to the
 * Notifications page (the Owner has no bell panel), so alerts stay one tap away now that the
 * tab bar carries the five seller tasks. The count caps at 9+, as the old tab badge did.
 */
export function OwnerBell({
  tone = "default",
  className,
}: {
  /** `onPetrol` is for the petrol identity band on Today: a plain white bell. */
  tone?: "default" | "onPetrol";
  className?: string;
}) {
  const unread = useUnreadCount();
  const onPetrol = tone === "onPetrol";

  return (
    <Link
      to="/notifications"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
      className={cn(
        "relative grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors duration-(--duration-quick) ease-standard focus-visible:outline-none focus-visible:ring-2",
        onPetrol
          ? "text-primary-foreground hover:bg-primary-hover focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          : "text-foreground hover:bg-surface-muted focus-visible:ring-ring",
        className,
      )}
    >
      <Bell className="h-5 w-5" aria-hidden />

      {unread > 0 && (
        <span
          aria-hidden
          className={cn(
            "absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold leading-none ring-2",
            onPetrol
              ? "bg-card text-primary ring-primary"
              : "bg-primary text-primary-foreground ring-background",
          )}
        >
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}
