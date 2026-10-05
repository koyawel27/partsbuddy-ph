import { Link, useRouterState } from "@tanstack/react-router";
import { Heart, Home, Search, User } from "lucide-react";

import { cn } from "@/lib/utils";

type Item = {
  to: "/customer" | "/customer/search" | "/customer/favorites" | "/customer/profile";
  label: string;
  icon: typeof Home;
  exact?: boolean;
};

const items: Item[] = [
  {
    to: "/customer",
    label: "Home",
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
    icon: Heart,
  },
  {
    to: "/customer/profile",
    label: "Profile",
    icon: User,
  },
];

export function CustomerBottomNav({ favCount = 0 }: { favCount?: number }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <nav
      className="rider-shell-width bottom-nav-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 shadow-[var(--shadow-raised)] backdrop-blur-md lg:hidden"
      aria-label="Rider navigation"
    >
      <ul className="grid h-14 grid-cols-4">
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
                  "relative flex flex-1 flex-col items-center justify-center gap-1 px-0.5 text-[10px] font-semibold leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-3 top-0 h-0.5 origin-center bg-primary transition-transform duration-150",
                    active ? "scale-x-100" : "scale-x-0",
                  )}
                />

                <Icon
                  className={cn(
                    "h-[19px] w-[19px] transition-transform duration-150",
                    active && "stroke-[2.4] motion-safe:-translate-y-0.5",
                  )}
                />

                <span className="max-w-full truncate">{item.label}</span>

                {item.to === "/customer/favorites" && favCount > 0 && (
                  <span className="absolute right-2 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground ring-2 ring-card">
                    {favCount > 9 ? "9+" : favCount}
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
