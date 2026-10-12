import { Link, useRouterState } from "@tanstack/react-router";
import { Boxes, ListChecks, Plus, Store, User } from "lucide-react";

import { cn } from "@/lib/utils";

type NavItem = {
  to: "/dashboard" | "/inventory" | "/parts/new" | "/shop" | "/settings";
  label: string;
  icon: typeof ListChecks;
  /** Extra path prefixes that keep this item current (sibling pages). */
  also?: string[];
  primary?: boolean;
};

// Labels follow decision 5 (Today · Stock · Add · Shop · Account). Routes are unchanged.
// Notifications moved to the header bell; Plans live under Account.
const items: NavItem[] = [
  { to: "/dashboard", label: "Today", icon: ListChecks, also: ["/insights"] },
  { to: "/inventory", label: "Stock", icon: Boxes },
  { to: "/parts/new", label: "Add", icon: Plus, primary: true },
  { to: "/shop", label: "Shop", icon: Store },
  { to: "/settings", label: "Account", icon: User, also: ["/pricing"] },
];

function isActive(pathname: string, item: NavItem) {
  const roots = [item.to, ...(item.also ?? [])];
  const onRoot = roots.some((root) => pathname === root || pathname.startsWith(`${root}/`));

  // Editing an existing part belongs to Stock; only /parts/new belongs to Add.
  if (item.to === "/inventory") {
    return onRoot || (pathname.startsWith("/parts/") && pathname !== "/parts/new");
  }

  return onRoot;
}

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav
      className="owner-shell-width bottom-nav-safe fixed inset-x-0 bottom-0 z-40 rounded-t-sheet bg-card pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] shadow-bar lg:hidden"
      aria-label="Shop owner navigation"
    >
      <ul className="grid h-(--rider-bottom-nav-height) grid-cols-5">
        {items.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;

          return (
            <li key={item.to} className="flex">
              <Link
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold leading-none transition-colors duration-(--duration-quick) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  active || item.primary
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid h-8 w-14 place-items-center rounded-full transition-[background-color,transform] duration-(--duration-base) ease-standard motion-safe:group-active:scale-95",
                    item.primary
                      ? "bg-primary text-primary-foreground group-hover:bg-primary-hover"
                      : active && "bg-primary-soft",
                  )}
                >
                  <Icon className={cn("h-[22px] w-[22px]", active && "stroke-[2.25]")} />
                </span>

                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
