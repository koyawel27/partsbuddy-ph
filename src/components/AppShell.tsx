import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { useRouter, useRouterState } from "@tanstack/react-router";

import { useOwnerGround } from "@/hooks/useOwnerGround";
import { useScrolled } from "@/hooks/useScrolled";
import { cn } from "@/lib/utils";

import { OfflineBanner } from "./OfflineBanner";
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

  return (
    <div className="min-h-[100dvh] bg-background lg:flex">
      <OwnerSidebar />

      <div
        className={cn(
          "owner-shell-width flex min-h-[100dvh] min-w-0 flex-1 flex-col lg:mx-0 lg:max-w-none",
          bottomNav ? "pb-bottom-nav lg:pb-0" : "pb-6",
        )}
      >
        <OfflineBanner />

        {title && (
          <header
            className={cn(
              "pt-safe sticky top-0 z-30 bg-background transition-shadow duration-(--duration-quick) ease-standard",
              scrolled && "shadow-topbar",
            )}
          >
            <div className="flex h-14 items-center gap-1 px-2 lg:h-16 lg:gap-2 lg:px-8">
              {showBack && (
                <button
                  type="button"
                  onClick={() => router.history.back()}
                  className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Go back"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <h1
                className={cn(
                  "min-w-0 flex-1 truncate font-title text-[20px] leading-tight lg:text-title-dense",
                  showBack ? "px-1" : "px-2 lg:px-0",
                )}
              >
                {title}
              </h1>

              {right}

              {bottomNav && pathname !== "/notifications" && <OwnerBell className="lg:hidden" />}
            </div>
          </header>
        )}

        <main className="min-w-0 flex-1">{children}</main>

        {bottomNav && <BottomNav />}
      </div>
    </div>
  );
}
