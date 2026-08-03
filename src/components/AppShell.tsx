import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "@tanstack/react-router";
import { OfflineBanner } from "./OfflineBanner";
import { BottomNav } from "./BottomNav";

export function AppShell({
  title,
  children,
  showBack,
  right,
  bottomNav = true,
  alertCount,
}: {
  title?: string;
  children: ReactNode;
  showBack?: boolean;
  right?: ReactNode;
  bottomNav?: boolean;
  alertCount?: number;
}) {
  const router = useRouter();
  return (
    <div className={`app-container flex flex-col ${bottomNav ? "pb-bottom-nav" : "pb-6"}`}>
      <OfflineBanner />
      {title && (
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-card/95 px-3 backdrop-blur">
          {showBack && (
            <button
              onClick={() => router.history.back()}
              className="grid h-11 w-11 place-items-center rounded-full text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Go back"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <h1 className="min-w-0 flex-1 truncate text-[17px] font-bold tracking-tight">{title}</h1>
          {right}
        </header>
      )}
      <main className="flex-1">{children}</main>
      {bottomNav && <BottomNav alertCount={alertCount} />}
    </div>
  );
}