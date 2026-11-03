import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useLayoutEffect, useRef } from "react";

import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";
import { CustomerDesktopNav } from "@/components/customer/CustomerDesktopNav";
import { useEnterMotion } from "@/hooks/useEnterMotion";
import { useFavorites } from "@/hooks/useFavorites";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { requireCustomer } from "@/lib/route-guards";
import { isRiderDetailPath } from "@/lib/rider-paths";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/customer")({
  beforeLoad: requireCustomer,

  component: CustomerLayout,
});

function CustomerLayout() {
  const { data: favs } = useFavorites();

  const favCount = favs?.length ?? 0;

  // The Rider app's deeper ground (src/styles.css) is set on <html>, so portalled menus and the
  // overscroll area match the page. It is removed again when leaving the Rider app.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("rider-ground");
    return () => root.classList.remove("rider-ground");
  }, []);

  const pathname = useRouterState({ select: (state) => state.location.pathname });
  // Detail pages swap the tab bar for their own contact bar and pad for it themselves.
  // One responsive tree: the desktop header and the phone tab bar are never mounted together.
  const isDesktop = useIsDesktop();
  const showTabBar = !isDesktop && !isRiderDetailPath(pathname);
  // Discover and Search are the two task screens with lists to scan. From 768px (tablet) they use a
  // wider 60rem column with two-column results; every other Customer page keeps the 48rem phone
  // column, which suits its single-column content.
  const wideTablet = pathname === "/customer" || pathname.startsWith("/customer/search");

  // Page content fades in on navigation, in place: the shell, the bars and everything inside the
  // page stay mounted. It is a fade only, because Part and Shop detail pages hold a fixed contact
  // bar, which a transform on this element would displace while it plays.
  const mainRef = useRef<HTMLElement>(null);
  useEnterMotion(mainRef, pathname, { duration: 160, skipFirst: true });

  // The phone map fills the screen down to the tab bar, so it needs no extra bottom padding
  // (with it, the page scrolled 24px past the map).
  const searchView = useRouterState({
    select: (state) =>
      state.location.pathname.startsWith("/customer/search")
        ? (state.location.search as { view?: string } | undefined)?.view
        : undefined,
  });

  return (
    <div
      className={cn(
        "min-h-[100dvh] bg-background",
        showTabBar && searchView !== "map" && "pb-bottom-nav",
      )}
    >
      {isDesktop && <CustomerDesktopNav favCount={favCount} />}

      {/* Below lg the content column matches the width of the tab bar (Discover and Search widen
          to 60rem on tablets); desktop is unconstrained. */}
      <main
        ref={mainRef}
        className={cn(
          "mx-auto w-full min-w-0 max-w-(--rider-shell-max-width) lg:max-w-none",
          wideTablet && "md:max-w-[60rem]",
        )}
      >
        <Outlet />
      </main>

      {!isDesktop && <CustomerBottomNav favCount={favCount} wide={wideTablet} />}
    </div>
  );
}
