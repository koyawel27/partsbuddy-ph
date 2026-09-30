import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Bell,
  ChevronRight,
  Crown,
  KeyRound,
  Loader2,
  LogOut,
  ShieldCheck,
  Store,
  Trash2,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { AppShell } from "@/components/AppShell";
import { FormField } from "@/components/FormField";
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
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

import { useProfile } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { requireShopOwner } from "@/lib/route-guards";

const nameSchema = z.object({
  full_name: z.string().trim().min(2).max(50),
});

export const Route = createFileRoute("/_authenticated/settings")({
  beforeLoad: requireShopOwner,

  head: () => ({
    meta: [
      {
        title: "Settings — PartsPH",
      },
      {
        name: "description",
        content: "Manage your account, notifications, and shop settings.",
      },
      {
        property: "og:title",
        content: "Settings — PartsPH",
      },
      {
        property: "og:description",
        content: "Manage your account, notifications, and shop settings.",
      },
      {
        name: "robots",
        content: "noindex",
      },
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
    if (profile) {
      setNotify(profile.low_stock_notifications);
    }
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
    if (profile) {
      reset({
        full_name: profile.full_name,
      });
    }
  }, [profile, reset]);

  async function saveName(value: { full_name: string }) {
    if (!profile) {
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: value.full_name,
      })
      .eq("id", profile.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Name updated");

    qc.invalidateQueries({
      queryKey: ["profile"],
    });
  }

  async function toggleNotify(value: boolean) {
    if (!profile) {
      return;
    }

    const previous = notify;

    setNotify(value);

    const { error } = await supabase
      .from("profiles")
      .update({
        low_stock_notifications: value,
      })
      .eq("id", profile.id);

    if (error) {
      setNotify(previous);
      toast.error(error.message);
    }
  }

  async function signOut() {
    await qc.cancelQueries();

    qc.clear();

    await supabase.auth.signOut();

    navigate({
      to: "/auth",
      search: {
        mode: "login",
      },
      replace: true,
    });
  }

  async function sendResetEmail() {
    if (!profile) {
      return;
    }

    const { data } = await supabase.auth.getUser();

    const email = data.user?.email;

    if (!email) {
      toast.error("No email address is available for this account.");

      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Password reset email sent");
  }

  async function deactivateAccount() {
    if (!profile || deactivating) {
      return;
    }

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
      <div className="mx-auto w-full max-w-[1120px] px-4 pb-8 pt-4 lg:px-8 lg:pb-10 lg:pt-6">
        <div className="mb-5">
          <p className="text-sm text-muted-foreground">
            Manage your shop account, preferences, and security.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
          <Card className="p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <UserRound className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <h2 className="font-bold text-foreground">Profile</h2>

                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Update how your name appears across PartsPH.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-border bg-surface-muted/40 px-3.5 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Account type
              </p>

              <div className="mt-1.5 flex items-center gap-2">
                <Store className="h-4 w-4 text-primary" />

                <p className="text-sm font-bold text-foreground">
                  {profile?.role === "shop_owner" ? "Shop Owner" : "Rider"}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit(saveName)}
              className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
            >
              <FormField label="Display name" htmlFor="fn" error={errors.full_name?.message}>
                <Input id="fn" className="h-11" {...register("full_name")} />
              </FormField>

              <Button
                type="submit"
                className="h-11 w-full sm:w-auto sm:px-5"
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Save changes
              </Button>
            </form>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <Store className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-bold text-foreground">Shop</h2>

                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Manage your public shop and subscription.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <Link
                to="/shop"
                className="group flex min-h-14 items-center gap-3 rounded-xl border border-border px-3.5 py-3 transition-colors hover:border-primary/30 hover:bg-primary-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-muted text-primary">
                  <Store className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">Shop profile</p>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Details, location, hours, and shop status.
                  </p>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/pricing"
                className="group flex min-h-14 items-center gap-3 rounded-xl border border-border px-3.5 py-3 transition-colors hover:border-primary/30 hover:bg-primary-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-muted text-primary">
                  <Crown className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">Plans</p>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    View your current plan and Premium options.
                  </p>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <Bell className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-bold text-foreground">Notifications</h2>

                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Choose which shop alerts need your attention.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-border">
              <div className="flex items-center justify-between gap-4 px-3.5 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">Low stock alerts</p>

                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    Notify me when inventory reaches its low-stock threshold.
                  </p>
                </div>

                <Switch
                  checked={notify}
                  onCheckedChange={toggleNotify}
                  className="shrink-0"
                  aria-label="Low stock notifications"
                />
              </div>

              <div className="border-t border-border">
                <Link
                  to="/notifications"
                  className="group flex items-center gap-3 px-3.5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <Bell className="h-4 w-4 text-primary" />

                  <span className="flex-1">View notifications</span>

                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-bold text-foreground">Security & access</h2>

                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Manage password access and your current session.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <Button
                variant="outline"
                className="h-11 w-full justify-start gap-2.5"
                onClick={sendResetEmail}
              >
                <KeyRound className="h-4 w-4" />
                Change password
              </Button>

              <Button
                variant="outline"
                className="h-11 w-full justify-start gap-2.5"
                onClick={signOut}
              >
                <LogOut className="h-4 w-4" />
                Log out
              </Button>
            </div>
          </Card>
        </div>

        <Card className="mt-4 border-destructive/25 p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-destructive-soft text-destructive">
                <Trash2 className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-bold text-foreground">Danger zone</h2>

                <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
                  Deactivating your account hides your profile and shop until you choose to
                  reactivate.
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              className="h-10 shrink-0 border-destructive/40 text-destructive hover:bg-destructive-soft hover:text-destructive sm:w-auto"
              onClick={() => setConfirmDeactivate(true)}
            >
              <Trash2 className="h-4 w-4" />
              Deactivate account
            </Button>
          </div>
        </Card>

        <p className="mt-6 text-center text-[11px] text-muted-foreground">
          PartsPH Shop Manager · v0.1.0
        </p>
      </div>

      <AlertDialog open={confirmDeactivate} onOpenChange={setConfirmDeactivate}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate account?</AlertDialogTitle>

            <AlertDialogDescription>
              Your profile will be deactivated, your shop will be hidden from Riders, and you will
              be signed out. Your account and data are not permanently deleted. You can reactivate
              your account the next time you sign in. After reactivation, your shop will remain
              hidden until you reopen it from Shop Profile.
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
