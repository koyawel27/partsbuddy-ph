import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  Bell,
  Box,
  ChevronLeft,
  ChevronRight,
  Crown,
  LayoutDashboard,
  Plus,
  Settings,
  Store,
} from "lucide-react";

import { useUnreadCount } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

const items = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/inventory",
    label: "Inventory",
    icon: Box,
  },
  {
    to: "/parts/new",
    label: "Add Part",
    icon: Plus,
  },
  {
    to: "/notifications",
    label: "Alerts",
    icon: Bell,
    badge: true,
  },
  {
    to: "/shop",
    label: "Shop Profile",
    icon: Store,
  },
  {
    to: "/pricing",
    label: "Plans",
    icon: Crown,
  },
  {
    to: "/settings",
    label: "Settings",
    icon: Settings,
  },
] as const;

export function OwnerSidebar() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const unread = useUnreadCount();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "relative hidden min-h-screen shrink-0 border-r border-border bg-card transition-[width] duration-300 ease-in-out lg:flex lg:flex-col",
        collapsed ? "w-[76px]" : "w-[220px]",
      )}
    >
      <div
        className={cn(
          "flex h-20 items-center border-b border-border transition-[padding] duration-300 ease-in-out",
          collapsed ? "justify-center px-3" : "px-5",
        )}
      >
        <Link
          to="/dashboard"
          className={cn(
            "flex min-w-0 items-center transition-all duration-300 ease-in-out",
            collapsed ? "justify-center" : "gap-3",
          )}
          title={collapsed ? "PartsPH Shop Owner" : undefined}
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground">
            PH
          </div>

          <div
            className={cn(
              "overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out",
              collapsed
                ? "max-w-0 -translate-x-1 opacity-0"
                : "max-w-[140px] translate-x-0 opacity-100",
            )}
          >
            <p className="text-lg font-extrabold tracking-tight">PartsPH</p>

            <p className="text-[11px] font-medium text-muted-foreground">Shop Owner</p>
          </div>
        </Link>
      </div>

      <button
        type="button"
        onClick={() => setCollapsed((value) => !value)}
        className="absolute -right-3 top-[66px] z-20 grid h-7 w-7 place-items-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>

      <nav
        className={cn(
          "flex-1 py-5 transition-[padding] duration-300 ease-in-out",
          collapsed ? "px-2.5" : "px-3",
        )}
      >
        <div
          className={cn(
            "overflow-hidden transition-all duration-300 ease-in-out",
            collapsed
              ? "mb-0 max-h-0 -translate-x-1 opacity-0"
              : "mb-2 max-h-6 translate-x-0 opacity-100",
          )}
        >
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Manage
          </p>
        </div>

        <div className="space-y-1">
          {items.map((item) => {
            const active = pathname === item.to || pathname.startsWith(`${item.to}/`);

            const Icon = item.icon;

            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "relative flex h-11 items-center rounded-xl text-sm font-semibold transition-all duration-300 ease-in-out",
                  collapsed ? "justify-center px-0" : "gap-3 px-3",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />

                <span
                  className={cn(
                    "overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out",
                    collapsed
                      ? "max-w-0 -translate-x-1 opacity-0"
                      : "max-w-[140px] translate-x-0 opacity-100",
                  )}
                >
                  {item.label}
                </span>

                {"badge" in item && item.badge && unread > 0 && (
                  <span
                    className={cn(
                      "grid place-items-center rounded-full bg-destructive font-bold text-destructive-foreground transition-all duration-300",
                      collapsed
                        ? "absolute right-1 top-1 h-4 min-w-4 px-1 text-[9px]"
                        : "ml-auto h-5 min-w-5 px-1.5 text-[10px]",
                    )}
                  >
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <div
        className={cn(
          "overflow-hidden transition-all duration-300 ease-in-out",
          collapsed
            ? "max-h-0 border-transparent px-5 py-0 opacity-0"
            : "max-h-16 border-t border-border px-5 py-4 opacity-100",
        )}
      >
        <p className="whitespace-nowrap text-[11px] leading-relaxed text-muted-foreground">
          PartsPH Shop Manager
        </p>
      </div>
    </aside>
  );
}
