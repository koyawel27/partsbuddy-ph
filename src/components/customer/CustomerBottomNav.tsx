import { Link, useRouterState } from "@tanstack/react-router";
import { Heart, Home, MapPin, Search, User } from "lucide-react";
import { cn } from "@/lib/utils";

type Item = {
  to: "/customer" | "/customer/search" | "/customer/map" | "/customer/favorites" | "/customer/profile";
  label: string;
  icon: typeof Home;
  exact?: boolean;
};

const items: Item[] = [
  { to: "/customer", label: "Home", icon: Home, exact: true },
  { to: "/customer/search", label: "Search", icon: Search },
  { to: "/customer/map", label: "Map", icon: MapPin },
  { to: "/customer/favorites", label: "Saved", icon: Heart },
  { to: "/customer/profile", label: "Profile", icon: User },
];

export function CustomerBottomNav({ favCount = 0 }: { favCount?: number }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="bottom-nav-safe fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card">
      <ul className="grid h-14 grid-cols-5">
        {items.map((it) => {
          const active = it.exact ? pathname === it.to : pathname === it.to || pathname.startsWith(it.to + "/");
          const Icon = it.icon;
          return (
            <li key={it.to} className="flex">
              <Link
                to={it.to}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{it.label}</span>
                {it.to === "/customer/favorites" && favCount > 0 && (
                  <span className="absolute right-4 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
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
