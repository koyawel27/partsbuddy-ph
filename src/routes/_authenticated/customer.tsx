import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { CustomerBottomNav } from "@/components/customer/CustomerBottomNav";
import { OfflineBanner } from "@/components/OfflineBanner";
import { useProfile } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";

export const Route = createFileRoute("/_authenticated/customer")({
  component: CustomerLayout,
});

function CustomerLayout() {
  const { data: profile, isLoading } = useProfile();
  const { data: favs } = useFavorites();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading || !profile) return;
    if (profile.role === "shop_owner") navigate({ to: "/dashboard", replace: true });
  }, [profile, isLoading, navigate]);

  return (
    <div className="app-container flex min-h-screen flex-col pb-16">
      <OfflineBanner />
      <main className="flex-1">
        <Outlet />
      </main>
      <CustomerBottomNav favCount={favs?.length ?? 0} />
    </div>
  );
}