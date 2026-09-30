import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { ArrowRight, Bike, MapPin, Search, Store, Wrench } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useProfile, useSession } from "@/hooks/useAuth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "PartsPH — Motorcycle parts, Philippines",
      },
      {
        name: "description",
        content:
          "PartsPH connects Philippine motorcycle owners with shops nearby. Shop owners manage inventory; riders find parts fast.",
      },
      {
        property: "og:title",
        content: "PartsPH",
      },
      {
        property: "og:description",
        content: "Motorcycle parts, Philippines.",
      },
    ],
  }),

  component: Landing,
});

function Landing() {
  const { user, loading: sessionLoading } = useSession();

  const { data: profile } = useProfile();

  const navigate = useNavigate();

  const resolvingAuth = sessionLoading || !!user;

  useEffect(() => {
    if (!user || !profile) {
      return;
    }

    if (!profile.is_active) {
      navigate({
        to: "/auth",
        search: {
          mode: "login",
          reason: "deactivated",
        },
        replace: true,
      });

      return;
    }

    if (!profile.role_finalized) {
      navigate({
        to: "/auth",
        search: {
          mode: "signup",
        },
        replace: true,
      });

      return;
    }

    if (profile.role === "shop_owner") {
      navigate({
        to: "/dashboard",
        replace: true,
      });
    } else {
      navigate({
        to: "/customer",
        replace: true,
      });
    }
  }, [user, profile, navigate]);

  if (resolvingAuth) {
    return <AuthTransition />;
  }

  return (
    <>
      <MobileLanding sessionLoading={sessionLoading} />

      <DesktopLanding />
    </>
  );
}

function MobileLanding({ sessionLoading }: { sessionLoading: boolean }) {
  return (
    <div className="app-container relative flex flex-col overflow-hidden lg:hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 top-10 h-52 w-52 rounded-full bg-primary-soft/70"
      />

      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-[300px] h-56 w-56 rounded-full bg-primary-soft/45"
      />

      <section className="relative flex flex-1 flex-col items-center px-5 pb-6 pt-12 text-center">
        <div className="grid h-18 w-18 place-items-center rounded-3xl bg-primary text-primary-foreground shadow-md">
          <Wrench className="h-9 w-9" />
        </div>

        <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.17em] text-primary">
          Motorcycle parts marketplace
        </p>

        <h1 className="mt-1.5 text-3xl font-bold tracking-tight">PartsPH</h1>

        <p className="mt-1.5 max-w-[310px] text-sm leading-relaxed text-muted-foreground">
          Motorcycle parts, made simple across the Philippines.
        </p>

        <div className="mt-7 w-full space-y-2.5 text-left">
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

        <div className="mt-4 grid w-full grid-cols-3 gap-2">
          <MobileBenefit icon={Search} title="Search parts" />

          <MobileBenefit icon={MapPin} title="Nearby shops" />

          <MobileBenefit icon={Store} title="Direct contact" />
        </div>
      </section>

      <div className="relative sticky bottom-0 space-y-2 border-t bg-card/95 p-4 backdrop-blur">
        <Button asChild size="lg" className="h-12 w-full text-base">
          <Link
            to="/auth"
            search={{
              mode: "signup",
            }}
          >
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
          <Link
            to="/auth"
            search={{
              mode: "login",
            }}
          >
            I already have an account
          </Link>
        </Button>
      </div>
    </div>
  );
}

function MobileBenefit({ icon: Icon, title }: { icon: typeof Store; title: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center rounded-xl border border-border bg-card/90 px-2 py-3 text-center shadow-[var(--shadow-card)] backdrop-blur">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-primary">
        <Icon className="h-4 w-4" />
      </span>

      <span className="mt-2 text-[10px] font-semibold leading-tight text-foreground">{title}</span>
    </div>
  );
}

function DesktopLanding() {
  return (
    <div className="hidden min-h-[100dvh] flex-col bg-background lg:flex">
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex h-18 w-full max-w-[1240px] items-center justify-between px-8 xl:px-10">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Wrench className="h-5 w-5" />
            </span>

            <span className="text-xl font-extrabold tracking-tight">PartsPH</span>
          </Link>

          <div className="flex items-center gap-2">
            <Button asChild variant="ghost">
              <Link
                to="/auth"
                search={{
                  mode: "login",
                }}
              >
                Sign in
              </Link>
            </Button>

            <Button asChild className="gap-1.5">
              <Link
                to="/auth"
                search={{
                  mode: "signup",
                }}
              >
                Get started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="relative flex flex-1 overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-primary-soft/70"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-48 -left-40 h-[480px] w-[480px] rounded-full bg-primary-soft/45"
        />

        <div className="relative mx-auto grid w-full max-w-[1240px] flex-1 grid-cols-[minmax(0,1.05fr)_minmax(460px,0.95fr)] items-center gap-16 px-8 py-16 xl:px-10">
          <section className="max-w-[650px]">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              Motorcycle parts marketplace
            </p>

            <h1 className="mt-4 text-[52px] font-extrabold leading-[1.04] tracking-[-0.035em] text-foreground xl:text-[60px]">
              Find the right motorcycle part near you.
            </h1>

            <p className="mt-6 max-w-[570px] text-lg leading-relaxed text-muted-foreground">
              PartsPH connects Riders with nearby motorcycle parts shops while giving Shop Owners a
              simple way to list, manage, and showcase inventory.
            </p>

            <div className="mt-8 flex items-center gap-3">
              <Button asChild size="lg" className="h-12 gap-2 px-6">
                <Link
                  to="/auth"
                  search={{
                    mode: "signup",
                  }}
                >
                  Get started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>

              <Button asChild variant="outline" size="lg" className="h-12 px-6">
                <Link
                  to="/auth"
                  search={{
                    mode: "login",
                  }}
                >
                  Sign in
                </Link>
              </Button>
            </div>

            <div className="mt-10 grid max-w-[600px] grid-cols-3 gap-3">
              <MiniBenefit icon={Search} title="Search parts" />

              <MiniBenefit icon={MapPin} title="Nearby shops" />

              <MiniBenefit icon={Store} title="Manage stock" />
            </div>
          </section>

          <section className="relative -translate-y-8">
            <div className="rounded-[28px] border border-border bg-card p-5 shadow-[var(--shadow-overlay)]">
              <div className="border-b border-border pb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                    PartsPH
                  </p>

                  <h2 className="mt-1 text-xl font-extrabold tracking-tight">
                    Built for both sides of the marketplace
                  </h2>
                </div>
              </div>

              <AudienceCard
                icon={Bike}
                eyebrow="For Riders"
                title="Find parts without visiting shop after shop."
                description="Search available inventory, discover nearby sellers, and contact shops directly."
              />

              <AudienceCard
                icon={Store}
                eyebrow="For Shop Owners"
                title="Put your inventory where Riders can find it."
                description="Manage listings, monitor stock, and see how Riders engage with your shop."
              />

              <div className="mt-4 rounded-2xl bg-primary px-5 py-4 text-primary-foreground">
                <p className="text-sm font-bold">Local marketplace, simpler search.</p>

                <p className="mt-1 text-[13px] leading-relaxed text-primary-foreground/75">
                  One place for Philippine Riders and motorcycle parts shops to connect.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-8 py-5 text-xs text-muted-foreground xl:px-10">
          <span>PartsPH</span>

          <span>Motorcycle parts, made simple across the Philippines.</span>
        </div>
      </footer>
    </div>
  );
}

function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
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

function MiniBenefit({ icon: Icon, title }: { icon: typeof Store; title: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-3 shadow-[var(--shadow-card)]">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
        <Icon className="h-4 w-4" />
      </span>

      <span className="text-[13px] font-semibold">{title}</span>
    </div>
  );
}

function AudienceCard({
  icon: Icon,
  eyebrow,
  title,
  description,
}: {
  icon: typeof Store;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mt-4 flex gap-4 rounded-2xl border border-border p-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
        <Icon className="h-5 w-5" />
      </span>

      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">{eyebrow}</p>

        <h3 className="mt-1 text-[15px] font-bold leading-snug">{title}</h3>

        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function AuthTransition() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-6 text-center">
      <div>
        <div className="mx-auto grid h-16 w-16 animate-pulse place-items-center rounded-3xl bg-primary text-primary-foreground shadow-md">
          <Wrench className="h-8 w-8" />
        </div>

        <p className="mt-6 text-lg font-semibold tracking-tight">PartsPH</p>

        <p className="mt-2 text-sm text-foreground">Signing you in...</p>

        <p className="mt-1 text-xs text-muted-foreground">Setting up your account.</p>
      </div>
    </div>
  );
}
