import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bookmark, Home, Search, User } from "lucide-react";

import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { CategoryIcon } from "@/components/system/CategoryIcon";
import { Input } from "@/components/ui/input";
import { useScrolled } from "@/hooks/useScrolled";
import { cn } from "@/lib/utils";

type Item = {
  to: "/customer" | "/customer/favorites" | "/customer/profile";
  label: string;
  icon: typeof Home;
  exact?: boolean;
};

// Labels follow decision 5 (Discover, Search, Saved, Account). Search intentionally has no nav
// item on desktop: the global search field below is the Search destination. The phone tab bar
// keeps Search as its own tab.
const items: Item[] = [
  {
    to: "/customer",
    label: "Discover",
    icon: Home,
    exact: true,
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

/** True when the key press is going to a field the Rider is typing in. */
function isTypingTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName));
}

export function CustomerDesktopNav({ favCount = 0 }: { favCount?: number }) {
  const navigate = useNavigate();
  const scrolled = useScrolled();
  const inputRef = useRef<HTMLInputElement>(null);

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
  const [focused, setFocused] = useState(false);

  // Keep the global field in step with the route: category links, cleared
  // queries, and back/forward navigation all flow through the URL.
  useEffect(() => {
    if (onSearchRoute) {
      setTerm(urlQ ?? "");
    }
  }, [onSearchRoute, urlQ]);

  // "/" jumps to the search field, unless the Rider is already typing somewhere.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      event.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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

  // The header is solid petrol, so it needs a shadow only once content scrolls under it. The
  // Search workspace has its own filter bar directly below, which casts the shadow instead.
  const castShadow = scrolled && !onSearchRoute;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-primary text-primary-foreground transition-shadow duration-(--duration-base) ease-standard",
        castShadow && "shadow-topbar",
      )}
    >
      <div className="rider-desktop-container flex h-(--rider-desktop-nav-height) items-center gap-6">
        <Link
          to="/customer"
          className="flex shrink-0 items-center gap-2 rounded-field focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
        >
          <CategoryIcon category="scooter" className="h-7 w-7" />

          <span className="text-[19px] font-title leading-none tracking-tight">PartsPH</span>
        </Link>

        <form role="search" onSubmit={submitSearch} className="min-w-0 max-w-[35rem] flex-1">
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
            />

            <Input
              ref={inputRef}
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Search parts, brands, or models"
              aria-label="Search parts, brands, or models"
              aria-keyshortcuts="/"
              autoComplete="off"
              className="pl-11 pr-12 text-foreground focus-visible:border-input focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            />

            {!term && !focused && (
              <kbd
                aria-hidden
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-tag bg-surface-muted px-1.5 py-0.5 font-sans text-[12px] font-semibold leading-none text-muted-foreground"
              >
                /
              </kbd>
            )}
          </div>
        </form>

        <nav aria-label="Rider navigation" className="ml-auto flex shrink-0 items-center gap-1">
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
                  "relative flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors duration-(--duration-quick) ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary",
                  active
                    ? "bg-card text-primary"
                    : "text-primary-foreground/85 hover:bg-primary-hover hover:text-primary-foreground",
                )}
              >
                <Icon aria-hidden className={cn("h-[18px] w-[18px]", active && "stroke-[2.25]")} />
                {item.label}

                {item.to === "/customer/favorites" && favCount > 0 && (
                  <span
                    className={cn(
                      "grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold leading-none",
                      active ? "bg-primary text-primary-foreground" : "bg-card text-primary",
                    )}
                  >
                    {favCount > 9 ? "9+" : favCount}
                  </span>
                )}
              </Link>
            );
          })}

          <CustomerNotificationButton tone="onPetrol" className="ml-2" />
        </nav>
      </div>
    </header>
  );
}
