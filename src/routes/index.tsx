import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { ArrowRight, MapPin, Search, Store } from "lucide-react";

import {
  BoltPinWatermark,
  PartroveLoader,
  PartroveLogo,
  PartroveMark,
  PartroveWordmark,
} from "@/components/brand/Partrove";
import { Button } from "@/components/ui/button";
import { useProfile, useSession } from "@/hooks/useAuth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "Partrove — Find the part. Find the shop.",
      },
      {
        name: "description",
        content:
          "Partrove helps motorcycle and car owners find parts at physical shops nearby, and helps those shops make their stock discoverable.",
      },
      {
        property: "og:title",
        content: "Partrove",
      },
      {
        property: "og:description",
        content: "Find the part. Find the shop.",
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
    <div className="app-container relative flex flex-col lg:hidden">
      {/* The Primary Black brand panel: the stacked logo in its dark version over a quiet Bolt Pin. */}
      <section className="relative isolate flex flex-col items-center overflow-hidden rounded-b-sheet bg-primary px-5 pb-8 pt-12 text-center text-primary-foreground">
        <BoltPinWatermark className="-bottom-28 -right-24 h-64 w-64" />

        <PartroveLogo layout="stacked" tone="dark" decorative className="h-32 w-auto" />

        <h1 className="sr-only">Partrove</h1>

        <p className="mt-6 text-lg font-semibold tracking-tight">Find the part. Find the shop.</p>

        <p className="mt-1.5 max-w-[310px] text-sm leading-relaxed text-primary-foreground/75">
          Motorcycle and car parts, listed by physical shops near you.
        </p>
      </section>

      <section className="flex flex-1 flex-col px-5 pb-6 pt-6">
        <div className="w-full space-y-2.5 text-left">
          <Feature
            icon={<Store className="h-5 w-5" />}
            title="For shop owners"
            text="List parts, keep stock up to date, and get found by nearby customers."
          />

          <Feature
            icon={<Search className="h-5 w-5" />}
            title="For customers"
            text="See which nearby shops list the part you need, then contact or visit."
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
          <Link to="/" aria-label="Partrove home" className="flex items-center">
            <PartroveLogo decorative className="h-9 w-auto" />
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

      <main className="relative isolate flex flex-1 overflow-hidden">
        <BoltPinWatermark onLight className="-right-40 -top-24 h-[38rem] w-[38rem]" />

        <div className="relative mx-auto grid w-full max-w-[1240px] flex-1 grid-cols-[minmax(0,1.05fr)_minmax(460px,0.95fr)] items-center gap-16 px-8 py-16 xl:px-10">
          <section className="max-w-[650px]">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
              Motorcycle and car parts, nearby
            </p>

            <h1 className="mt-4 text-[52px] font-extrabold leading-[1.04] tracking-[-0.035em] text-foreground xl:text-[60px]">
              Find the part. Find the shop.
            </h1>

            <p className="mt-6 max-w-[570px] text-lg leading-relaxed text-muted-foreground">
              Partrove helps motorcycle and car owners see which physical shops nearby list the part
              they need, and gives Shop Owners a simple way to make their stock discoverable.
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
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                    Partrove
                  </p>

                  <h2 className="mt-1 text-xl font-extrabold tracking-tight">
                    Built for both sides of the marketplace
                  </h2>
                </div>
              </div>

              <AudienceCard
                icon={Search}
                eyebrow="For Customers"
                title="Find parts without visiting shop after shop."
                description="Search listed inventory, discover nearby shops, and contact them directly."
              />

              <AudienceCard
                icon={Store}
                eyebrow="For Shop Owners"
                title="Put your inventory where customers can find it."
                description="Manage listings, update stock, and see how customers engage with your shop."
              />

              <div className="relative isolate mt-4 overflow-hidden rounded-2xl bg-primary px-5 py-4 text-primary-foreground">
                <BoltPinWatermark className="-bottom-10 -right-6 h-32 w-32" />

                <PartroveLogo tone="dark" decorative className="h-6 w-auto" />

                <p className="mt-3 text-[13px] leading-relaxed text-primary-foreground/75">
                  No online checkout or delivery: Partrove shows what nearby shops list, then you
                  contact or visit the shop.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-8 py-5 text-xs text-muted-foreground xl:px-10">
          <span className="inline-flex items-center gap-2 font-semibold text-foreground">
            <PartroveMark small decorative className="h-4 w-4" />
            Partrove
          </span>

          <span>Find the part. Find the shop.</span>
        </div>
      </footer>
    </div>
  );
}

function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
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
        <PartroveLoader className="mx-auto h-16 w-16" />

        <PartroveWordmark title="Partrove" className="mx-auto mt-6 h-6 w-auto" />

        <p className="mt-2 text-sm text-foreground">Signing you in...</p>

        <p className="mt-1 text-xs text-muted-foreground">Setting up your account.</p>
      </div>
    </div>
  );
}
