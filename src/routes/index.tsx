import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Wrench, Search, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile, useSession } from "@/hooks/useAuth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PartsPH — Motorcycle parts, Philippines" },
      {
        name: "description",
        content:
          "PartsPH connects Philippine motorcycle owners with shops nearby. Shop owners manage inventory; riders find parts fast.",
      },
      { property: "og:title", content: "PartsPH" },
      { property: "og:description", content: "Motorcycle parts, Philippines." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { user, loading: sessionLoading } = useSession();
  const { data: profile } = useProfile();
  const navigate = useNavigate();

  // While the session is unresolved, or an authenticated user is present
  // (profile may still be loading, fetching, or finalizing the Google signup
  // role), keep the branded auth transition. The public landing page renders
  // only after session resolution confirms there is no authenticated user,
  // so it can never flash before the redirect effect runs.
  const resolvingAuth = sessionLoading || !!user;

  useEffect(() => {
    if (!user || !profile) return;

    if (!profile.is_active) {
      navigate({
        to: "/auth",
        search: { mode: "login", reason: "deactivated" },
        replace: true,
      });
      return;
    }

    if (!profile.role_finalized) {
      navigate({ to: "/auth", search: { mode: "signup" }, replace: true });
      return;
    }

    if (profile.role === "shop_owner") {
      navigate({ to: "/dashboard", replace: true });
    } else {
      navigate({ to: "/customer", replace: true });
    }
  }, [user, profile, navigate]);

  if (resolvingAuth) return <AuthTransition />;

  return (
    <div className="app-container flex flex-col">
      <section className="flex flex-1 flex-col items-center px-6 pt-16 pb-8 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-3xl bg-primary text-primary-foreground shadow-md">
          <Wrench className="h-10 w-10" />
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight">PartsPH</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Motorcycle parts, made simple across the Philippines.
        </p>

        <div className="mt-10 w-full space-y-3 text-left">
          <Feature
            icon={<Store className="h-5 w-5" />}
            title="For shop owners"
            text="List parts, track stock, and reach more riders."
          />
          <Feature
            icon={<Search className="h-5 w-5" />}
            title="For riders"
            text="Find the exact part you need from shops nearby."
          />
        </div>
      </section>
      <div className="sticky bottom-0 space-y-2 border-t bg-card/95 p-4 backdrop-blur">
        <Button asChild size="lg" className="h-12 w-full text-base">
          <Link to="/auth" search={{ mode: "signup" }}>
            Get started
          </Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          size="lg"
          className="h-12 w-full text-base"
          disabled={sessionLoading}
        >
          <Link to="/auth" search={{ mode: "login" }}>
            I already have an account
          </Link>
        </Button>
      </div>
    </div>
  );
}

function AuthTransition() {
  return (
    <div className="app-container flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-3xl bg-primary text-primary-foreground shadow-md animate-pulse">
        <Wrench className="h-8 w-8" />
      </div>
      <p className="mt-6 text-lg font-semibold tracking-tight">PartsPH</p>
      <p className="mt-2 text-sm text-foreground">Signing you in...</p>
      <p className="mt-1 text-xs text-muted-foreground">Setting up your account.</p>
    </div>
  );
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}
