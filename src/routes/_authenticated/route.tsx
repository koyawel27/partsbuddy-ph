import { createFileRoute, Outlet, redirect, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth", search: { mode: "login" } });
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active, role_finalized")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profile?.is_active === false) {
      throw redirect({
        to: "/auth",
        search: { mode: "login", reason: "deactivated" },
        replace: true,
      });
    }

    if (profile?.role_finalized === false) {
      throw redirect({
        to: "/auth",
        search: { mode: "signup" },
        replace: true,
      });
    }

    const role: "customer" | "shop_owner" =
      profile?.role === "shop_owner" ? "shop_owner" : "customer";
    return { userId: data.user.id, role, profileMissing: !profile };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { profileMissing } = Route.useRouteContext();
  const router = useRouter();
  const qc = useQueryClient();

  if (profileMissing) {
    async function signOut() {
      await qc.cancelQueries();
      qc.clear();
      await supabase.auth.signOut();
      router.navigate({ to: "/auth", search: { mode: "login" }, replace: true });
    }
    return (
      <div className="app-container flex min-h-screen items-center justify-center px-5">
        <div className="max-w-sm rounded-card bg-card p-6 text-center shadow-rest">
          <h1 className="font-title text-[18px] leading-tight text-foreground">
            Account profile could not be loaded
          </h1>
          <p className="mt-2 text-meta leading-relaxed text-muted-foreground">
            We couldn't load your Partrove profile. Try again, or sign out and back in.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button onClick={() => router.invalidate()}>Retry</Button>
            <Button variant="subtle" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
