import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LogOut, Store, Trash2, KeyRound, Loader2, Crown, Bell } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/AppShell";
import { FormField } from "@/components/FormField";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { requireShopOwner } from "@/lib/route-guards";

const nameSchema = z.object({ full_name: z.string().trim().min(2).max(50) });

export const Route = createFileRoute("/_authenticated/settings")({
  beforeLoad: requireShopOwner,
  head: () => ({
    meta: [
      { title: "Settings — PartsPH" },
      { name: "description", content: "Manage your account, notifications, and shop settings." },
      { property: "og:title", content: "Settings — PartsPH" },
      {
        property: "og:description",
        content: "Manage your account, notifications, and shop settings.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Settings,
});

function Settings() {
  const { data: profile } = useProfile();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [notify, setNotify] = useState(true);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  useEffect(() => {
    if (profile) setNotify(profile.low_stock_notifications);
  }, [profile]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(nameSchema),
  });
  useEffect(() => {
    if (profile) reset({ full_name: profile.full_name });
  }, [profile, reset]);

  async function saveName(v: { full_name: string }) {
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: v.full_name })
      .eq("id", profile!.id);
    if (error) return toast.error(error.message);
    toast.success("Name updated");
    qc.invalidateQueries({ queryKey: ["profile"] });
  }

  async function toggleNotify(v: boolean) {
    setNotify(v);
    const { error } = await supabase
      .from("profiles")
      .update({ low_stock_notifications: v })
      .eq("id", profile!.id);
    if (error) toast.error(error.message);
  }

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "login" }, replace: true });
  }

  async function sendResetEmail() {
    if (!profile) return;
    const { data } = await supabase.auth.getUser();
    const email = data.user?.email;
    if (!email) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error(error.message);
    else toast.success("Password reset email sent");
  }

  async function deactivateAccount() {
    if (!profile || deactivating) return;
    setDeactivating(true);
    const { error } = await supabase.rpc("deactivate_my_account");
    if (error) {
      setDeactivating(false);
      toast.error("Could not deactivate your account. Please try again.");
      return;
    }
    await signOut();
  }

  return (
    <AppShell title="Settings">
      <div className="space-y-5 px-4 py-4">
        <Card className="p-4">
          <p className="meta-label">Profile</p>
          <p className="meta-label mt-2">Account type</p>
          <p className="mt-1 text-sm font-semibold">
            {profile?.role === "shop_owner" ? "Shop Owner" : "Rider"}
          </p>
          <form onSubmit={handleSubmit(saveName)} className="mt-3 space-y-3">
            <FormField label="Display name" htmlFor="fn" error={errors.full_name?.message}>
              <Input id="fn" {...register("full_name")} />
            </FormField>
            <div className="flex justify-center">
              <Button type="submit" className="w-full sm:w-40" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="h-3 w-3 animate-spin" />}
                Save
              </Button>
            </div>
          </form>
        </Card>

        {profile?.role === "shop_owner" && (
          <Card className="p-4">
            <p className="meta-label">Shop</p>
            <div className="mt-3 space-y-2">
              <Button asChild variant="outline" className="w-full justify-start gap-2">
                <Link to="/shop">
                  <Store className="h-4 w-4" /> Edit shop profile
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start gap-2">
                <Link to="/pricing">
                  <Crown className="h-4 w-4" /> My plan
                </Link>
              </Button>
            </div>
          </Card>
        )}

        <Card className="p-4">
          <p className="meta-label">Notifications</p>
          <Button asChild variant="outline" className="mt-3 w-full justify-start gap-2">
            <Link to="/notifications">
              <Bell className="h-4 w-4" /> View notifications
            </Link>
          </Button>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold">Low stock alerts</p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                Get notified when parts run low.
              </p>
            </div>
            <Switch checked={notify} onCheckedChange={toggleNotify} className="shrink-0" />
          </div>
        </Card>

        <Card className="p-4">
          <p className="meta-label">Account</p>
          <div className="mt-3 space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={sendResetEmail}
            >
              <KeyRound className="h-4 w-4" /> Change password
            </Button>
            <Button variant="outline" className="w-full justify-start gap-2" onClick={signOut}>
              <LogOut className="h-4 w-4" /> Log out
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-2 border-destructive/40 text-destructive hover:bg-destructive-soft hover:text-destructive"
              onClick={() => setConfirmDeactivate(true)}
            >
              <Trash2 className="h-4 w-4" /> Deactivate account
            </Button>
          </div>
        </Card>

        <p className="text-center text-xs text-muted-foreground">PartsPH · v0.1.0</p>
      </div>

      <AlertDialog open={confirmDeactivate} onOpenChange={setConfirmDeactivate}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate account?</AlertDialogTitle>
            <AlertDialogDescription>
              Your profile will be deactivated, your shop will be hidden from Riders, and you will
              be signed out. Your account and data are not permanently deleted. Reactivation is not
              available in the app yet.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deactivating}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={deactivateAccount}
              disabled={deactivating}
              className="bg-destructive text-destructive-foreground"
            >
              {deactivating && <Loader2 className="h-4 w-4 animate-spin" />}
              Deactivate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
