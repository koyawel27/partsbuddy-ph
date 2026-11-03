import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { Notice } from "@/components/Notice";
import { DesktopToday } from "@/components/owner/DesktopToday";
import { TodayView } from "@/components/owner/TodayView";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { useProfile } from "@/hooks/useAuth";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { useShopParts } from "@/hooks/useParts";
import { useMyShop } from "@/hooks/useShop";
import { useSubscription } from "@/hooks/useSubscription";
import { requireShopOwner } from "@/lib/route-guards";
import { getSignedUrl } from "@/lib/storage";

export const Route = createFileRoute("/_authenticated/dashboard")({
  beforeLoad: requireShopOwner,
  head: () => ({
    meta: [
      { title: "Today — Partrove" },
      {
        name: "description",
        content: "See what needs attention in your shop and keep stock current.",
      },
      {
        property: "og:title",
        content: "Today — Partrove",
      },
      {
        property: "og:description",
        content: "See what needs attention in your shop and keep stock current.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { data: profile } = useProfile();

  const {
    data: shop,
    isPending: shopPending,
    isSuccess: shopSuccess,
    isError: shopError,
    refetch: refetchShop,
    isFetching: shopFetching,
  } = useMyShop();

  const navigate = useNavigate();

  useEffect(() => {
    if (profile && profile.role !== "shop_owner") {
      navigate({ to: "/customer", replace: true });
    } else if (shopSuccess && !shop && profile?.role === "shop_owner") {
      navigate({ to: "/onboarding", replace: true });
    }
  }, [profile, shop, shopSuccess, navigate]);

  const {
    data: parts = [],
    isPending: partsPending,
    isError: partsError,
    failureCount: partsFailureCount,
    refetch: refetchParts,
    isFetching: partsFetching,
  } = useShopParts(shop?.id);

  const { data: sub } = useSubscription(shop?.id);

  const tier = sub?.tier ?? shop?.subscription_tier ?? "free";

  const partsFailed = partsError || partsFailureCount > 0;

  const [logo, setLogo] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    if (shop?.logo_url) {
      getSignedUrl("shop-logos", shop.logo_url).then((url) => {
        if (alive) {
          setLogo(url);
        }
      });
    } else {
      setLogo(null);
    }

    return () => {
      alive = false;
    };
  }, [shop?.logo_url]);

  // One tree: phones and tablets get TodayView, desktop gets DesktopToday.
  const isDesktop = useIsDesktop();

  if (shopPending) {
    return (
      <AppShell>
        <div className="mx-auto w-full max-w-[84rem] space-y-4 px-4 py-4 lg:px-8 lg:py-6">
          <Skeleton className="h-24 rounded-card" />

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-20 rounded-card" />
            <Skeleton className="h-20 rounded-card" />
            <Skeleton className="h-20 rounded-card" />
          </div>

          <Skeleton className="h-80 rounded-card" />
        </div>
      </AppShell>
    );
  }

  if (shopError) {
    return (
      <AppShell title="Today">
        <div className="mx-auto w-full max-w-[84rem] px-4 py-4 lg:px-8 lg:py-8">
          <Notice
            tone="error"
            title="Couldn't load your shop"
            description="Your shop data couldn't be loaded. Check your connection and try again."
            action={
              <Button size="sm" disabled={shopFetching} onClick={() => refetchShop()}>
                {shopFetching ? "Retrying…" : "Try again"}
              </Button>
            }
          />
        </div>
      </AppShell>
    );
  }

  if (!shop) {
    return (
      <AppShell title="Today">
        <div className="mx-auto w-full max-w-[84rem] space-y-3 px-4 py-4 lg:px-8 lg:py-8">
          <Skeleton className="h-20 rounded-card" />
          <Skeleton className="h-24 rounded-card" />
        </div>
      </AppShell>
    );
  }

  const Body = isDesktop ? DesktopToday : TodayView;

  return (
    <Body
      shop={shop}
      parts={parts}
      partsPending={partsPending}
      partsFailed={partsFailed}
      partsFetching={partsFetching}
      refetchParts={refetchParts}
      tier={tier}
      logo={logo}
    />
  );
}
