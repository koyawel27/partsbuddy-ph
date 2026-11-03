import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CalendarDays, Info, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { PlanCard } from "@/components/PlanCard";
import { UpgradeModal } from "@/components/UpgradeModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { useProfile } from "@/hooks/useAuth";
import { useMyShop } from "@/hooks/useShop";
import { PREMIUM_PRICE_PHP, useCancelSubscription, useSubscription } from "@/hooks/useSubscription";
import { requireShopOwner } from "@/lib/route-guards";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/pricing")({
  beforeLoad: requireShopOwner,

  head: () => ({
    meta: [
      {
        title: "Plans & Pricing — Partrove",
      },
      {
        name: "description",
        content: "Upgrade your shop to Premium for unlimited listings and priority placement.",
      },
      {
        property: "og:title",
        content: "Plans & Pricing — Partrove",
      },
      {
        property: "og:description",
        content: "Upgrade your shop to Premium for unlimited listings and priority placement.",
      },
      {
        name: "robots",
        content: "noindex",
      },
    ],
  }),

  component: Pricing,
});

function Pricing() {
  const { data: profile } = useProfile();
  const { data: shop } = useMyShop();
  const navigate = useNavigate();

  const { data: sub } = useSubscription(shop?.id);

  const cancel = useCancelSubscription(shop?.id);

  const [open, setOpen] = useState(false);

  const isOwner = profile?.role === "shop_owner";

  const tier = sub?.tier ?? shop?.subscription_tier ?? "free";

  const isPremium = tier === "premium";

  const periodDate = sub?.current_period_end
    ? new Date(sub.current_period_end).toLocaleDateString("en-PH", {
        dateStyle: "medium",
      })
    : null;

  return (
    <AppShell title="Plans" showBack>
      <div className="mx-auto w-full max-w-4xl px-4 pb-8 pt-2 md:px-6 lg:max-w-[84rem] lg:px-8 lg:pb-10 lg:pt-2">
        <p className="max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
          Choose the plan that fits how you manage and grow your shop.
        </p>

        {!isOwner && (
          <p className="mt-4 rounded-card bg-surface-muted p-4 text-sm text-muted-foreground">
            Premium plans are for shop owners.
          </p>
        )}

        {/* Wide desktop (1280px and up): the plans and the seller's subscription state on the left,
            the plain-language notes and the demo disclaimer in a column on the right. Below 1280px
            the 216px sidebar leaves too little width for two plan cards and a 21rem rail, so the
            notes sit under the plans. The DOM order is unchanged. */}
        <div className="lg:mt-6 xl:grid xl:grid-cols-[minmax(0,1fr)_21rem] xl:items-start xl:gap-6">
          <div className="min-w-0">
            <section className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:mt-0">
              <PlanCard
                name="Free"
                price="₱0"
                description="Everything you need to start listing parts and running your shop."
                current={tier === "free"}
                className={cn(tier === "free" ? "order-1" : "order-2", "md:order-none")}
                features={[
                  "Up to 50 parts",
                  "Standard placement in Customer search",
                  "Performance dashboard",
                ]}
              />

              <PlanCard
                name="Premium"
                price={`₱${PREMIUM_PRICE_PHP}`}
                priceSuffix="/ month"
                description="Designed for active shops that need more listings and stronger visibility."
                highlight
                current={isPremium}
                label={isPremium ? undefined : "Best for growing shops"}
                className={cn(isPremium ? "order-1" : "order-2", "md:order-none")}
                features={[
                  "Unlimited parts",
                  "Priority placement in Customer search",
                  "Performance dashboard",
                ]}
                footer={
                  isOwner && !isPremium ? (
                    <Button
                      className="w-full"
                      onClick={() =>
                        shop
                          ? setOpen(true)
                          : navigate({
                              to: "/onboarding",
                            })
                      }
                    >
                      <Sparkles className="h-4 w-4" />
                      Upgrade to Premium
                    </Button>
                  ) : null
                }
              />
            </section>

            {isPremium && (
              <section className="mt-5">
                <Card className="p-5 sm:p-6">
                  <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                    <div className="flex min-w-0 gap-3">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-[16px] font-title text-foreground">
                            Subscription status
                          </h2>

                          <Badge variant="success">Premium</Badge>
                        </div>

                        <p className="mt-1 text-sm text-muted-foreground">
                          Your shop currently has Premium benefits enabled.
                        </p>

                        {periodDate && (
                          <div className="mt-3 flex items-center gap-2 text-[13px] text-muted-foreground">
                            <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />

                            <span>
                              {sub?.cancel_at_period_end ? "Access ends" : "Renews"} on{" "}
                              <span className="font-semibold text-foreground">{periodDate}</span>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      <Button
                        variant="subtle"
                        className="w-full md:w-auto"
                        disabled={sub?.cancel_at_period_end || cancel.isPending}
                        onClick={async () => {
                          try {
                            await cancel.mutateAsync();

                            toast.success("Will not renew at period end");
                          } catch (error) {
                            toast.error(error instanceof Error ? error.message : "Failed");
                          }
                        }}
                      >
                        {sub?.cancel_at_period_end
                          ? "Cancels at period end"
                          : cancel.isPending
                            ? "Cancelling…"
                            : "Cancel plan"}
                      </Button>
                    </div>
                  </div>
                </Card>
              </section>
            )}
          </div>

          <div className="min-w-0 xl:rounded-card xl:bg-card xl:p-5 xl:shadow-rest">
            <section className="mt-6 grid gap-5 md:grid-cols-2 md:gap-8 xl:mt-0 xl:grid-cols-1 xl:gap-6">
              <div className="flex gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />

                <div>
                  <h2 className="text-[15px] font-title text-foreground">Good to know</h2>

                  <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                    Verified status is separate from Premium. Listing boosts are optional promotions
                    and are not included with either plan.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />

                <div>
                  <h2 className="text-[15px] font-title text-foreground">Listing boosts</h2>

                  <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                    Boosts cost{" "}
                    <span className="font-semibold text-foreground">₱49 for 7 days</span> and can be
                    purchased separately from your subscription.
                  </p>
                </div>
              </div>
            </section>

            <p className="mt-6 rounded-card bg-surface-muted px-4 py-3 text-center text-[13px] leading-relaxed text-muted-foreground lg:text-left">
              Demo environment — no real payment will be collected. Premium activation currently
              simulates a 30-day subscription.
            </p>
          </div>
        </div>
      </div>

      <UpgradeModal open={open} onOpenChange={setOpen} shopId={shop?.id} />
    </AppShell>
  );
}
