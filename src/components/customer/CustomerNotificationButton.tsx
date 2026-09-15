import { Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { useUnreadCount } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

type Props = {
  tone?: "default" | "inverse";
  className?: string;
};

export function CustomerNotificationButton({
  tone = "default",
  className,
}: Props) {
  const unread = useUnreadCount();

  return (
    <Link
      to="/customer/notifications"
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
    </Link>
  );
}
