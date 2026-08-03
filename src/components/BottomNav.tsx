import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, Box, LayoutDashboard, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUnreadCount } from "@/hooks/useNotifications";

type NavItem = {
  to: "/dashboard" | "/inventory" | "/parts/new" | "/notifications" | "/settings";
  label: string;
  icon: typeof LayoutDashboard;
  primary?: boolean;
};
const items: NavItem[] = [
  { to: "/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/inventory", label: "Inventory", icon: Box },
  { to: "/parts/new", label: "Add", icon: Plus, primary: true },
  { to: "/notifications", label: "Alerts", icon: Bell },
  { to: "/settings", label: "Profile", icon: User },
];

export function BottomNav({ alertCount = 0 }: { alertCount?: number }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const unread = useUnreadCount();
  const badge = Math.max(alertCount, unread);
  return (
    <nav className="bottom-nav-safe fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card shadow-[var(--shadow-raised)]">
      <ul className="grid h-14 grid-cols-5">
        {items.map((it) => {
          const active = pathname === it.to || pathname.startsWith(it.to + "/");
          const Icon = it.icon;
          if (it.primary) {
            return (
              <li key={it.to} className="flex items-center justify-center">
                <Link
                  to={it.to}
                  className="grid h-12 w-12 -translate-y-3 place-items-center rounded-full border-4 border-card bg-primary text-primary-foreground shadow-[var(--shadow-raised)] transition-transform hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-95"
                  aria-label={it.label}
                >
                  <Icon className="h-5 w-5" />
                </Link>
              </li>
            );
          }
          return (
            <li key={it.to} className="flex">
              <Link
                to={it.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-1 px-0.5 text-[10px] font-semibold leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid h-6 w-11 place-items-center rounded-full transition-colors",
                    active && "bg-primary-soft",
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="max-w-full truncate">{it.label}</span>
                {it.to === "/notifications" && badge > 0 && (
                  <span className="absolute right-2 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}