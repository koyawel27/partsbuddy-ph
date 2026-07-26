import { useNavigate } from "@tanstack/react-router";
import { Bell, Box, Crown, Info, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NotificationRow, NotificationType } from "@/hooks/useNotifications";
import { useMarkNotification } from "@/hooks/useNotifications";

function iconFor(type: NotificationType) {
  switch (type) {
    case "low_stock":
      return { Icon: Bell, className: "bg-warning/20 text-warning-foreground" };
    case "new_stock":
      return { Icon: Box, className: "bg-success/10 text-success" };
    case "subscription":
      return { Icon: Crown, className: "bg-primary/10 text-primary" };
    case "promotion":
      return { Icon: Tag, className: "bg-primary/10 text-primary" };
    default:
      return { Icon: Info, className: "bg-muted text-muted-foreground" };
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

export function NotificationItem({ n }: { n: NotificationRow }) {
  const { Icon, className } = iconFor(n.type);
  const mark = useMarkNotification();
  const navigate = useNavigate();

  function onClick() {
    if (!n.is_read) mark.mutate({ id: n.id, isRead: true });
    const meta = n.metadata as { part_id?: string; shop_id?: string };
    if (n.type === "low_stock" && meta.part_id) {
      navigate({ to: "/parts/$id", params: { id: meta.part_id } });
    } else if (n.type === "new_stock" && meta.part_id) {
      navigate({ to: "/customer/parts/$partId", params: { partId: meta.part_id } });
    } else if (n.type === "subscription") {
      navigate({ to: "/pricing" });
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border border-border p-3 text-left transition-colors",
        n.is_read ? "bg-card" : "bg-primary/5",
      )}
    >
      <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", className)}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-sm", !n.is_read && "font-semibold")}>{n.title}</p>
          <span className="shrink-0 text-[10px] text-muted-foreground">{timeAgo(n.created_at)}</span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.body}</p>
      </div>
      {!n.is_read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
    </button>
  );
}