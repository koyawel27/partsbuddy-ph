import { createFileRoute, Outlet } from "@tanstack/react-router";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";
import { OfflineBanner } from "@/components/OfflineBanner";
import { useFavorites } from "@/hooks/useFavorites";
import { requireCustomer } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/customer")({
  beforeLoad: requireCustomer,
  component: CustomerLayout,
});

function CustomerLayout() {
  const { data: favs } = useFavorites();

  return (
    <div className="rider-app-container pb-bottom-nav flex flex-col animate-in fade-in duration-200 motion-reduce:animate-none">
      <OfflineBanner />
      <main className="flex-1">
        <Outlet />
      </main>
      <CustomerBottomNav favCount={favs?.length ?? 0} />
    </div>
  );
}