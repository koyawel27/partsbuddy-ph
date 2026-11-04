import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PREMIUM_PRICE_PHP, useUpgrade } from "@/hooks/useSubscription";
import { Confetti } from "./Confetti";

export function UpgradeModal({
  open,
  onOpenChange,
  shopId,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  shopId: string | undefined;
}) {
  const upgrade = useUpgrade(shopId);
  const [success, setSuccess] = useState(false);

  async function onConfirm() {
    try {
      await upgrade.mutateAsync();
      setSuccess(true);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    }
  }

  function close(o: boolean) {
    if (!o) setSuccess(false);
    onOpenChange(o);
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        {success && <Confetti />}
        {success ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-center">🎉 You're Premium!</DialogTitle>
              <DialogDescription className="text-center">
                Your shop now has unlimited listings and priority placement in Customer search.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="sm:justify-center">
              <Button onClick={() => close(false)}>Awesome</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Start Premium?</DialogTitle>
              <DialogDescription>
                Demo only — no payment will be collected. Confirm to activate a 30-day Premium demo
                (₱{PREMIUM_PRICE_PHP}/month equivalent).
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button onClick={onConfirm} disabled={upgrade.isPending}>
                {upgrade.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm ₱{PREMIUM_PRICE_PHP}/mo
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
