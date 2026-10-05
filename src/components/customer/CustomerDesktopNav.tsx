import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bike, Heart, Home, Search, User } from "lucide-react";

import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Item = {
  to: "/customer" | "/customer/favorites" | "/customer/profile";
  label: string;
  icon: typeof Home;
  exact?: boolean;
};

// Search intentionally has no nav item on desktop: the global search field
// below is the Search destination. Mobile keeps Search in the bottom nav.
const items: Item[] = [
  {
    to: "/customer",
    label: "Home",
    icon: Home,
    exact: true,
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
  const navigate = useNavigate();

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const urlQ = useRouterState({
    select: (state) =>
      state.location.pathname.startsWith("/customer/search")
        ? (state.location.search as { q?: string } | undefined)?.q
        : undefined,
  });

  const onSearchRoute = pathname.startsWith("/customer/search");

  const [term, setTerm] = useState(onSearchRoute ? (urlQ ?? "") : "");

  // Keep the global field in step with the route: category links, cleared
  // queries, and back/forward navigation all flow through the URL.
  useEffect(() => {
    if (onSearchRoute) {
      setTerm(urlQ ?? "");
    }
  }, [onSearchRoute, urlQ]);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();

    navigate({
      to: "/customer/search",
      search: {
        q: term.trim(),
        view: "list",
        radius: 25,
        sort: "nearest",
      },
      // Pressing Enter while already on Search updates the current entry
      // instead of stacking history, matching the page's own q writes.
      replace: onSearchRoute,
    });
  }

  return (
    <header className="sticky top-0 z-40 hidden border-b border-border bg-card/95 backdrop-blur-md lg:block">
      <div className="flex h-16 w-full items-center gap-4 px-6 xl:gap-6 xl:px-8">
        <Link to="/customer" className="flex shrink-0 items-center gap-3">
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

        <form role="search" onSubmit={submitSearch} className="min-w-0 max-w-xl flex-1">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Search parts, brands, or models..."
              aria-label="Search parts, brands, or models"
              className="h-10 rounded-full border-border bg-surface-muted/60 pl-10 pr-4 text-[13px] transition-colors focus-visible:bg-card focus-visible:ring-primary/30"
            />
          </div>
        </form>

        <nav aria-label="Rider navigation" className="flex shrink-0 items-center gap-1">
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

          <CustomerNotificationButton className="ml-1" />
        </nav>
      </div>
    </header>
  );
}
