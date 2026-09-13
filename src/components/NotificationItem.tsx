import { useNavigate } from "@tanstack/react-router";
import { Bell, Box, Crown, Info, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NotificationRow, NotificationType } from "@/hooks/useNotifications";
import { useMarkNotification } from "@/hooks/useNotifications";

function iconFor(type: NotificationType) {
  switch (type) {
    case "low_stock":
      return { Icon: Bell, className: "bg-warning-soft text-warning", label: "Low stock" };
    case "new_stock":
      return { Icon: Box, className: "bg-success-soft text-success", label: "New stock" };
    case "subscription":
      return { Icon: Crown, className: "bg-accent-soft text-accent", label: "Subscription" };
    case "promotion":
      return { Icon: Tag, className: "bg-primary-soft text-primary", label: "Promotion" };
    default:
      return { Icon: Info, className: "bg-muted text-muted-foreground", label: "System" };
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

export function NotificationItem({
  n,
  audience = "shop_owner",
}: {
  n: NotificationRow;
  audience?: "customer" | "shop_owner";
}) {
  const { Icon, className, label } = iconFor(n.type);
  const mark = useMarkNotification();
  const navigate = useNavigate();

  function onClick() {
    if (!n.is_read) mark.mutate({ id: n.id, isRead: true });

    const meta = (n.metadata ?? {}) as { part_id?: unknown };
    const partId = typeof meta.part_id === "string" && meta.part_id ? meta.part_id : null;

    if (audience === "shop_owner" && n.type === "low_stock" && partId) {
      navigate({ to: "/parts/$id", params: { id: partId } });
    } else if (audience === "customer" && n.type === "new_stock" && partId) {
      navigate({ to: "/customer/parts/$partId", params: { partId } });
    } else if (audience === "shop_owner" && n.type === "subscription") {
      navigate({ to: "/pricing" });
    }
  }

  const customerStyle = audience === "customer";

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full min-h-[68px] items-start gap-3 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        customerStyle ? "border-b border-border py-3.5" : "rounded-2xl border p-3.5",
        customerStyle
          ? (n.is_read ? "bg-card hover:bg-surface-muted/40" : "bg-primary-soft/45 hover:bg-primary-soft/65")
          : (n.is_read ? "border-border bg-card hover:bg-secondary/50" : "border-primary/25 bg-primary-soft hover:bg-primary-soft/80"),
      )}
    >
      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", className)} aria-hidden>
        <Icon className="h-4.5 w-4.5" />
      </span>
      <span className="sr-only">{label}. {n.is_read ? "Read" : "Unread"}.</span>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "break-words text-[15px] leading-snug text-foreground",
            n.is_read ? "font-medium" : "font-bold",
          )}
        >
          {n.title}
        </p>
        <p className="mt-1 break-words text-[13px] leading-relaxed text-muted-foreground">{n.body}</p>
        <p className="mt-1.5 text-[12px] text-muted-foreground">{timeAgo(n.created_at)}</p>
      </div>
      {!n.is_read && (
        <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" aria-hidden />
      )}
    </button>
  );
}
