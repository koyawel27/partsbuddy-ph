import { useRef, type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { useRouter, useRouterState } from "@tanstack/react-router";

import { useEnterMotion } from "@/hooks/useEnterMotion";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useOwnerGround } from "@/hooks/useOwnerGround";
import { useScrolled } from "@/hooks/useScrolled";
import { cn } from "@/lib/utils";

import { BottomNav } from "./BottomNav";
import { OwnerSidebar } from "./OwnerSidebar";
import { OwnerBell } from "./owner/OwnerBell";

export function AppShell({
  title,
  children,
  showBack,
  right,
  bottomNav = true,
}: {
  title?: string;
  children: ReactNode;
  showBack?: boolean;
  right?: ReactNode;
  bottomNav?: boolean;
}) {
  const router = useRouter();
  const scrolled = useScrolled();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useOwnerGround();

  // The page area fades in on every Owner navigation. The sidebar and the header are not part of
  // it, so the shell stays still while the content settles. Phones and tablets rise a few pixels;
  // the desktop only fades.
  const isDesktop = useIsDesktop();
  const mainRef = useRef<HTMLElement>(null);
  useEnterMotion(mainRef, pathname, {
    distance: isDesktop ? 0 : 8,
    duration: isDesktop ? 140 : 180,
  });

  // The bell is in the header on every Owner page that has one. Below 1024px it sits next to the
  // tab bar's own destinations, so it is left out of pages that hide the tab bar. The
  // Notifications page is the full list, so it has no bell.
  const showBell = pathname !== "/notifications" && (bottomNav || isDesktop);

  // On desktop the sidebar already names every destination, so the Back chevron stays only on
  // pages that have no tab-bar root (the part editor). On phones and tablets it is unchanged.
  const backOnDesktop = showBack && !bottomNav;

  return (
    <div className="min-h-[100dvh] bg-background lg:flex">
      {/* The sidebar is ten tab stops. This lets a keyboard user skip it on every page. */}
      <a
        href="#owner-main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("owner-main")?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-field focus:bg-card focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-primary focus:shadow-sheet focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>

      <OwnerSidebar />

      <div
        className={cn(
          "owner-shell-width flex min-h-[100dvh] min-w-0 flex-1 flex-col lg:mx-0 lg:max-w-none",
          bottomNav ? "pb-bottom-nav lg:pb-0" : "pb-6 lg:pb-0",
        )}
      >
        {title && (
          <header
            className={cn(
              // Phones and tablets: a white bar over the canvas, like the Customer headers and the
              // white browser theme colour. Desktop: the header sits on the canvas beside the sidebar.
              "pt-safe sticky top-0 z-30 bg-card transition-shadow duration-(--duration-quick) ease-standard lg:bg-background",
              scrolled && "shadow-topbar",
            )}
          >
            <div className="flex h-14 items-center gap-1 px-2 lg:mx-auto lg:h-16 lg:max-w-[84rem] lg:gap-2 lg:px-8">
              {showBack && (
                <button
                  type="button"
                  onClick={() => router.history.back()}
                  className={cn(
                    "grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    !backOnDesktop && "lg:hidden",
                  )}
                  aria-label="Go back"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <h1
                className={cn(
                  "min-w-0 flex-1 truncate font-title text-[20px] leading-tight lg:text-title-dense",
                  showBack ? "px-1" : "px-2",
                  backOnDesktop ? "lg:px-1" : "lg:px-0",
                )}
              >
                {title}
              </h1>

              {right}

              {showBell && <OwnerBell />}
            </div>
          </header>
        )}

        <main
          ref={mainRef}
          id="owner-main"
          tabIndex={-1}
          className="min-w-0 flex-1 focus:outline-none"
        >
          {children}
        </main>

        {bottomNav && <BottomNav />}
      </div>
    </div>
  );
}
