import { useNavigate } from "@tanstack/react-router";
import { Bell, Box, Crown, Info, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NotificationRow, NotificationType } from "@/hooks/useNotifications";
import { useMarkNotification } from "@/hooks/useNotifications";

export type NotificationAudience = "customer" | "shop_owner";

function iconFor(type: NotificationType) {
  switch (type) {
    case "low_stock":
      return { Icon: Bell, className: "text-warning", label: "Low stock" };
    case "new_stock":
      return { Icon: Box, className: "text-success", label: "New stock" };
    case "subscription":
      return { Icon: Crown, className: "text-muted-foreground", label: "Subscription" };
    case "promotion":
      return { Icon: Tag, className: "text-primary", label: "Promotion" };
    default:
      return { Icon: Info, className: "text-muted-foreground", label: "System" };
  }
}

function timeAgo(iso: string) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 2) return "Yesterday";
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString("en-PH", { month: "short", day: "numeric" });
}

/**
 * One notification row. Rows are flat for both roles: they sit directly on whatever surface holds
 * them (the bell panel or the page) with a hairline between rows that starts at the text. Unread is
 * a petrol bar on the leading edge, a dot, a petrol timestamp and a heavier title, so it never
 * relies on colour alone and nothing is tinted. The audience only decides where a row leads.
 */
export function NotificationItem({
  n,
  audience = "shop_owner",
  compact = false,
  onNavigate,
}: {
  n: NotificationRow;
  audience?: NotificationAudience;
  /** Panel rows clamp the body to two lines; the full page shows all of it. */
  compact?: boolean;
  /** Called when the row sends the user to another page. */
  onNavigate?: () => void;
}) {
  const { Icon, className, label } = iconFor(n.type);
  const mark = useMarkNotification();
  const navigate = useNavigate();

  function onClick() {
    if (!n.is_read) mark.mutate({ id: n.id, isRead: true });

    const meta = (n.metadata ?? {}) as { part_id?: unknown };
    const partId = typeof meta.part_id === "string" && meta.part_id ? meta.part_id : null;

    if (audience === "shop_owner" && n.type === "low_stock" && partId) {
      onNavigate?.();
      navigate({ to: "/parts/$id", params: { id: partId } });
    } else if (audience === "customer" && n.type === "new_stock" && partId) {
      onNavigate?.();
      navigate({ to: "/customer/parts/$partId", params: { partId } });
    } else if (audience === "shop_owner" && n.type === "subscription") {
      onNavigate?.();
      navigate({ to: "/pricing" });
    }
  }

  const unread = !n.is_read;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex w-full min-h-[68px] items-start gap-3 bg-card px-4 py-3.5 text-left transition-colors duration-(--duration-quick) ease-standard hover:bg-hover",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        "not-first:before:pointer-events-none not-first:before:absolute not-first:before:left-[3.25rem] not-first:before:right-0 not-first:before:top-0 not-first:before:border-t not-first:before:border-border not-first:before:content-['']",
        // The bar is always present and fades, so marking a row read does not blink.
        "after:pointer-events-none after:absolute after:inset-y-0 after:left-0 after:w-[3px] after:bg-primary after:transition-opacity after:duration-(--duration-quick) after:content-['']",
        unread ? "after:opacity-100" : "after:opacity-0",
      )}
    >
      <span
        className={cn("mt-0.5 grid h-6 w-6 shrink-0 place-items-center", className)}
        aria-hidden
      >
        <Icon className={cn("h-5 w-5", unread && "stroke-[2.25]")} />
      </span>
      <span className="sr-only">
        {label}. {unread ? "Unread" : "Read"}.
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p
            className={cn(
              "min-w-0 break-words text-[15px] leading-snug text-foreground",
              unread ? "font-semibold" : "font-medium",
            )}
          >
            {n.title}
          </p>
          <span
            className={cn(
              "flex shrink-0 items-center gap-1.5 pt-0.5 text-[12px] tabular-nums",
              unread ? "font-semibold text-primary" : "text-foreground-tertiary",
            )}
          >
            {timeAgo(n.created_at)}
            {unread && <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />}
          </span>
        </div>
        <p
          className={cn(
            "mt-1 break-words text-[13px] leading-relaxed text-muted-foreground",
            compact && "line-clamp-2",
          )}
        >
          {n.body}
        </p>
      </div>
    </button>
  );
}
