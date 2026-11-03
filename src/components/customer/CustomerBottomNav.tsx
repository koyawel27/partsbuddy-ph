import { Link, useRouterState } from "@tanstack/react-router";
import { Bookmark, Home, Search, User } from "lucide-react";

import { isRiderDetailPath } from "@/lib/rider-paths";
import { cn } from "@/lib/utils";

type Item = {
  to: "/customer" | "/customer/search" | "/customer/favorites" | "/customer/profile";
  label: string;
  icon: typeof Home;
  exact?: boolean;
};

// Labels follow decision 5 (Discover, Search, Saved, Account). Routes are unchanged.
const items: Item[] = [
  {
    to: "/customer",
    label: "Discover",
    icon: Home,
    exact: true,
  },
  {
    to: "/customer/search",
    label: "Search",
    icon: Search,
  },
  {
    to: "/customer/favorites",
    label: "Saved",
    icon: Bookmark,
  },
  {
    to: "/customer/profile",
    label: "Account",
    icon: User,
  },
];

/**
 * `wide` matches the 60rem tablet column of Discover and Search, so the bar's edges line up with
 * the content above it.
 */
export function CustomerBottomNav({
  favCount = 0,
  wide = false,
}: {
  favCount?: number;
  wide?: boolean;
}) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  if (isRiderDetailPath(pathname)) return null;

  return (
    <nav
      className={cn(
        "rider-shell-width bottom-nav-safe fixed inset-x-0 bottom-0 z-40 bg-card pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] shadow-bar lg:hidden",
        wide && "md:max-w-[60rem]",
      )}
      aria-label="Customer navigation"
    >
      <ul className="grid h-(--rider-bottom-nav-height) grid-cols-4">
        {items.map((item) => {
          const active = item.exact
            ? pathname === item.to
            : pathname === item.to || pathname.startsWith(`${item.to}/`);

          const Icon = item.icon;

          return (
            <li key={item.to} className="flex">
              <Link
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold leading-none transition-colors duration-(--duration-quick) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "relative grid h-8 w-14 place-items-center rounded-full transition-[background-color,transform] duration-(--duration-base) ease-standard motion-safe:group-active:scale-95",
                    active && "bg-primary-soft",
                  )}
                >
                  <Icon className={cn("h-[22px] w-[22px]", active && "stroke-[2.25]")} />

                  {item.to === "/customer/favorites" && favCount > 0 && (
                    <span className="absolute right-1 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground ring-2 ring-card">
                      {favCount > 9 ? "9+" : favCount}
                    </span>
                  )}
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
