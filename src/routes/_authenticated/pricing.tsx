import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PlanCard } from "@/components/PlanCard";
import { UpgradeModal } from "@/components/UpgradeModal";
import { useProfile } from "@/hooks/useAuth";
import { useMyShop } from "@/hooks/useShop";
import {
  PREMIUM_PRICE_PHP,
  useCancelSubscription,
  useSubscription,
} from "@/hooks/useSubscription";
import { requireShopOwner } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/pricing")({
  beforeLoad: requireShopOwner,
  head: () => ({
    meta: [
      { title: "Plans & Pricing — PartsPH" },
      { name: "description", content: "Upgrade your shop to Premium for unlimited listings and priority placement." },
      { property: "og:title", content: "Plans & Pricing — PartsPH" },
      { property: "og:description", content: "Upgrade your shop to Premium for unlimited listings and priority placement." },
      { name: "robots", content: "noindex" },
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

  return (
    <AppShell title="Plans" showBack>
      <div className="space-y-4 px-4 py-4">
        {!isOwner && (
          <Card className="p-4 text-sm text-muted-foreground">
            Premium plans are for shop owners.
          </Card>
        )}

        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
          <PlanCard
            name="Free"
            price="₱0"
            current={tier === "free"}
            features={[
              "Up to 50 parts",
              "Basic search visibility",
              "Standard analytics",
            ]}
          />
          <PlanCard
            name="Premium"
            price={`₱${PREMIUM_PRICE_PHP}/mo`}
            highlight
            current={tier === "premium"}
            features={[
              "Unlimited parts",
              "Priority placement in search",
              "Verified badge",
              "Full analytics dashboard",
              "Boost listings for extra reach",
            ]}
            footer={
              isOwner ? (
                tier === "premium" ? (
                  <Button
                    variant="outline"
                    className="w-full"
                    disabled={sub?.cancel_at_period_end || cancel.isPending}
                    onClick={async () => {
                      try {
                        await cancel.mutateAsync();
                        toast.success("Will not renew at period end");
                      } catch (e) {
                        toast.error(e instanceof Error ? e.message : "Failed");
                      }
                    }}
                  >
                    {sub?.cancel_at_period_end ? "Cancels at period end" : "Cancel plan"}
                  </Button>
                ) : (
                  <Button className="w-full" onClick={() => (shop ? setOpen(true) : navigate({ to: "/onboarding" }))}>
                    Upgrade
                  </Button>
                )
              ) : null
            }
          />
        </div>

        {sub?.current_period_end && tier === "premium" && (
          <Card className="p-3 text-xs text-muted-foreground">
            {sub.cancel_at_period_end ? "Cancels" : "Renews"} on{" "}
            {new Date(sub.current_period_end).toLocaleDateString("en-PH", { dateStyle: "medium" })}.
          </Card>
        )}

        <p className="pt-2 text-center text-[11px] text-muted-foreground">
          Demo only — no payment will be collected. You can cancel anytime.
        </p>
      </div>

      <UpgradeModal open={open} onOpenChange={setOpen} shopId={shop?.id} />
    </AppShell>
  );
}