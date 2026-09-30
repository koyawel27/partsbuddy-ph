import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CalendarDays, Info, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { PlanCard } from "@/components/PlanCard";
import { UpgradeModal } from "@/components/UpgradeModal";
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
        title: "Plans & Pricing — PartsPH",
      },
      {
        name: "description",
        content: "Upgrade your shop to Premium for unlimited listings and priority placement.",
      },
      {
        property: "og:title",
        content: "Plans & Pricing — PartsPH",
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
      <div className="mx-auto w-full max-w-[1180px] px-4 pb-8 pt-4 lg:px-8 lg:pb-10 lg:pt-6">
        <div className="max-w-2xl">
          <p className="text-sm text-muted-foreground">
            Choose the plan that fits how you manage and grow your shop.
          </p>
        </div>

        {!isOwner && (
          <Card className="mt-4 p-4 text-sm text-muted-foreground">
            Premium plans are for shop owners.
          </Card>
        )}

        <section className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
          <PlanCard
            name="Free"
            price="₱0"
            description="Everything you need to start listing parts and running your shop."
            current={tier === "free"}
            className={cn(tier === "free" ? "order-1" : "order-2", "lg:order-none")}
            features={[
              "Up to 50 parts",
              "Standard placement in Rider search",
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
            className={cn(isPremium ? "order-1" : "order-2", "lg:order-none")}
            features={[
              "Unlimited parts",
              "Priority placement in Rider search",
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
            <Card className="overflow-hidden">
              <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-foreground">Subscription status</h2>

                      <span className="rounded-full bg-success-soft px-2.5 py-1 text-[10px] font-bold text-success">
                        Premium
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-muted-foreground">
                      Your shop currently has Premium benefits enabled.
                    </p>

                    {periodDate && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                        <CalendarDays className="h-4 w-4 shrink-0" />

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
                    variant="outline"
                    className="w-full sm:w-auto"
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

        <section className="mt-5 grid gap-3 lg:grid-cols-2">
          <Card className="p-4 sm:p-5">
            <div className="flex gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-soft">
                <Info className="h-4 w-4 text-primary" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-foreground">Good to know</h2>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Verified status is separate from Premium. Listing boosts are optional promotions
                  and are not included with either plan.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-soft">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-foreground">Listing boosts</h2>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Boosts cost <span className="font-semibold text-foreground">₱49 for 7 days</span>{" "}
                  and can be purchased separately from your subscription.
                </p>
              </div>
            </div>
          </Card>
        </section>

        <div className="mt-5 rounded-xl border border-dashed border-border px-4 py-3 text-center">
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Demo environment — no real payment will be collected. Premium activation currently
            simulates a 30-day subscription.
          </p>
        </div>
      </div>

      <UpgradeModal open={open} onOpenChange={setOpen} shopId={shop?.id} />
    </AppShell>
  );
}
