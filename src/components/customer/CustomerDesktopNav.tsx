import { Link, useRouterState } from "@tanstack/react-router";
import { Bike, Heart, Home, Search, User } from "lucide-react";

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

export function CustomerDesktopNav({ favCount = 0 }: { favCount?: number }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <header className="sticky top-0 z-40 hidden border-b border-border bg-card/95 backdrop-blur-md lg:block">
      <div className="flex h-16 w-full items-center justify-between px-6 xl:px-8">
        <Link to="/customer" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Bike className="h-5 w-5" />
          </span>

          <div>
            <p className="text-[16px] font-extrabold leading-none tracking-tight">PartsPH</p>

            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Rider marketplace
            </p>
          </div>
        </Link>

        <nav aria-label="Rider navigation" className="flex items-center gap-1">
          {items.map((item) => {
            const active = item.exact
              ? pathname === item.to
              : pathname === item.to || pathname.startsWith(`${item.to}/`);

            const Icon = item.icon;

            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-10 items-center gap-2 rounded-lg px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}

                {item.to === "/customer/favorites" && favCount > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[9px] font-bold text-primary-foreground">
                    {favCount > 9 ? "9+" : favCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
