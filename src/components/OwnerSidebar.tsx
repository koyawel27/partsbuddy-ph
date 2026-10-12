import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Bell,
  Boxes,
  ChevronsLeft,
  ChevronsRight,
  Crown,
  LineChart,
  ListChecks,
  Plus,
  Store,
  User,
  type LucideIcon,
} from "lucide-react";

import { useMyShop } from "@/hooks/useShop";
import { useUnreadCount } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

type NavItem = {
  to:
    | "/dashboard"
    | "/inventory"
    | "/insights"
    | "/notifications"
    | "/shop"
    | "/pricing"
    | "/settings";
  label: string;
  icon: LucideIcon;
  badge?: boolean;
  /** Extra path prefixes that keep this item current (sibling pages). */
  also?: string[];
};

// Names follow decision 5 (Today · Stock · Add · Shop · Account). The groups only add spacing and a
// small label; every route is the one the phone tab bar uses. Add part is the primary action, so
// it is a button above the list rather than a list item.
const GROUPS: { label: string | null; items: NavItem[] }[] = [
  {
    label: null,
    items: [
      { to: "/dashboard", label: "Today", icon: ListChecks },
      { to: "/inventory", label: "Stock", icon: Boxes },
    ],
  },
  {
    label: "Review",
    items: [
      { to: "/insights", label: "Insights", icon: LineChart },
      { to: "/notifications", label: "Alerts", icon: Bell, badge: true },
    ],
  },
  {
    label: "Manage",
    items: [
      { to: "/shop", label: "Shop", icon: Store },
      { to: "/pricing", label: "Plans", icon: Crown },
      { to: "/settings", label: "Account", icon: User },
    ],
  },
];

const COLLAPSE_KEY = "partsph:owner-sidebar-collapsed";

function readCollapsed() {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    return false;
  }
}

function isActive(pathname: string, item: NavItem) {
  const roots = [item.to, ...(item.also ?? [])];
  const onRoot = roots.some((root) => pathname === root || pathname.startsWith(`${root}/`));

  // Editing an existing part belongs to Stock; only /parts/new belongs to Add.
  if (item.to === "/inventory") {
    return onRoot || (pathname.startsWith("/parts/") && pathname !== "/parts/new");
  }

  return onRoot;
}

/**
 * The Owner desktop sidebar (1024px and up). It sits directly on the workspace ground with no
 * panel or rule of its own, so the white panels read as the content. The current item is a soft
 * petrol pill with petrol text and a heavier icon.
 */
export function OwnerSidebar() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const unread = useUnreadCount();
  const { data: shop } = useMyShop();

  const [collapsed, setCollapsed] = useState(false);

  // Read after mount: the preference only exists in the browser.
  useEffect(() => {
    setCollapsed(readCollapsed());
  }, []);

  function toggle() {
    setCollapsed((current) => {
      const next = !current;

      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        // The preference simply is not remembered.
      }

      return next;
    });
  }

  const addActive = pathname === "/parts/new";

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-[100dvh] shrink-0 flex-col transition-[width] duration-(--duration-quick) ease-standard lg:flex",
        collapsed ? "w-[4.5rem]" : "w-[13.5rem]",
      )}
    >
      <div className={cn("flex h-16 shrink-0 items-center", collapsed ? "justify-center" : "px-5")}>
        <Link
          to="/dashboard"
          className="flex min-w-0 items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="PartsPH Shop Owner, Today"
        >
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-control bg-primary text-[13px] font-bold text-primary-foreground"
            aria-hidden
          >
            PH
          </span>

          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-title leading-tight text-foreground">
                PartsPH
              </span>
              <span className="block truncate text-[12px] leading-tight text-muted-foreground">
                Shop Owner
              </span>
            </span>
          )}
        </Link>
      </div>

      <nav aria-label="Shop owner navigation" className="flex-1 overflow-y-auto px-3 pb-4 pt-2">
        <Link
          to="/parts/new"
          aria-current={addActive ? "page" : undefined}
          aria-label={collapsed ? "Add part" : undefined}
          title={collapsed ? "Add part" : undefined}
          className={cn(
            "flex h-(--control-height) items-center justify-center gap-2 rounded-field text-sm font-semibold text-primary-foreground transition-colors duration-(--duration-quick) ease-standard hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            addActive ? "bg-primary-hover" : "bg-primary",
          )}
        >
          <Plus className="h-[18px] w-[18px] shrink-0" aria-hidden />
          {!collapsed && <span>Add part</span>}
        </Link>

        <div className="mt-4 space-y-4">
          {GROUPS.map((group, index) => (
            <div key={group.label ?? `group-${index}`}>
              {group.label && !collapsed && (
                <p className="px-3 pb-1 text-label text-foreground-tertiary">{group.label}</p>
              )}

              {group.label && collapsed && (
                <div className="mx-auto mb-2 h-px w-6 bg-rule" aria-hidden />
              )}

              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(pathname, item);
                  const Icon = item.icon;
                  const showBadge = item.badge && unread > 0;

                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        aria-current={active ? "page" : undefined}
                        aria-label={
                          collapsed
                            ? showBadge
                              ? `${item.label}, ${unread} unread`
                              : item.label
                            : undefined
                        }
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "relative flex h-9 items-center rounded-control text-[14px] font-semibold transition-colors duration-(--duration-quick) ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          collapsed ? "justify-center" : "gap-3 px-3",
                          active
                            ? "bg-primary-soft text-primary"
                            : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
                        )}
                      >
                        <Icon
                          className={cn("h-[18px] w-[18px] shrink-0", active && "stroke-[2.25]")}
                          aria-hidden
                        />

                        {!collapsed && (
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        )}

                        {showBadge && (
                          <span
                            aria-hidden={collapsed ? true : undefined}
                            className={cn(
                              "grid place-items-center rounded-full bg-primary font-bold leading-none text-primary-foreground tabular-nums",
                              collapsed
                                ? "absolute right-1 top-0.5 h-4 min-w-4 px-1 text-[10px]"
                                : "h-5 min-w-5 px-1.5 text-[11px]",
                            )}
                          >
                            {unread > 99 ? "99+" : unread}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div className="shrink-0 px-3 pb-4">
        {shop?.name && !collapsed && (
          <p
            className="mb-2 truncate px-3 text-[12px] leading-tight text-muted-foreground"
            title={shop.name}
          >
            {shop.name}
          </p>
        )}

        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "flex h-9 w-full items-center rounded-control text-[13px] font-semibold text-muted-foreground transition-colors duration-(--duration-quick) ease-standard hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            collapsed ? "justify-center" : "gap-3 px-3",
          )}
        >
          {collapsed ? (
            <ChevronsRight className="h-[18px] w-[18px]" aria-hidden />
          ) : (
            <>
              <ChevronsLeft className="h-[18px] w-[18px]" aria-hidden />
              Collapse
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
