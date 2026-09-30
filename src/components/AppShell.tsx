import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "@tanstack/react-router";

import { OfflineBanner } from "./OfflineBanner";
import { BottomNav } from "./BottomNav";
import { OwnerSidebar } from "./OwnerSidebar";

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

  return (
    <div className="min-h-[100dvh] bg-background lg:flex">
      <OwnerSidebar />

      <div
        className={`app-container flex min-w-0 flex-1 flex-col lg:mx-0 lg:max-w-none ${
          bottomNav ? "pb-bottom-nav lg:pb-0" : "pb-6"
        }`}
      >
        <OfflineBanner />

        {title && (
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-card/95 px-3 backdrop-blur lg:h-16 lg:px-8">
            {showBack && (
              <button
                onClick={() => router.history.back()}
                className="grid h-11 w-11 place-items-center rounded-full text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Go back"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <h1 className="min-w-0 flex-1 truncate text-[17px] font-bold tracking-tight lg:text-xl">
              {title}
            </h1>

            {right}
          </header>
        )}

        <main className="min-w-0 flex-1">{children}</main>

        {bottomNav && <BottomNav />}
      </div>
    </div>
  );
}