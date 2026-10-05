import { createFileRoute, Outlet } from "@tanstack/react-router";

import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";
import { CustomerDesktopNav } from "@/components/customer/CustomerDesktopNav";
import { OfflineBanner } from "@/components/OfflineBanner";
import { useFavorites } from "@/hooks/useFavorites";
import { requireCustomer } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/customer")({
  beforeLoad: requireCustomer,

  component: CustomerLayout,
});

function CustomerLayout() {
  const { data: favs } = useFavorites();

  const favCount = favs?.length ?? 0;

  return (
    <div className="min-h-[100dvh] bg-background pb-bottom-nav lg:pb-0">
      <CustomerDesktopNav favCount={favCount} />

      <OfflineBanner />

      <main className="min-w-0">
        <Outlet />
      </main>

      <CustomerBottomNav favCount={favCount} />
    </div>
  );
}
