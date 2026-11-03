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
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { AppShell } from "@/components/AppShell";
import { FormField } from "@/components/FormField";
import { FormSection } from "@/components/FormSection";
import { GroupedList, GroupedListItem } from "@/components/system/GroupedList";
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
        title: "Account — Partrove",
      },
      {
        name: "description",
        content: "Manage your account, notifications, and shop settings.",
      },
      {
        property: "og:title",
        content: "Account — Partrove",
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
    <AppShell title="Account">
      <div className="mx-auto w-full max-w-4xl px-4 pb-8 pt-2 md:px-6 lg:max-w-[84rem] lg:px-8 lg:pb-10 lg:pt-2">
        <div className="space-y-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
          <FormSection
            panel
            title="Profile"
            icon={<UserRound className="h-4 w-4" />}
            description="Update how your name appears across Partrove."
          >
            <div className="flex items-center justify-between gap-3 rounded-card bg-surface-muted px-4 py-3">
              <div className="min-w-0">
                <p className="text-label text-muted-foreground">Account type</p>

                <p className="mt-0.5 text-[15px] font-semibold text-foreground">
                  {profile?.role === "shop_owner" ? "Shop Owner" : "Customer"}
                </p>
              </div>

              <Store className="h-5 w-5 shrink-0 text-primary" aria-hidden />
            </div>

            <form
              onSubmit={handleSubmit(saveName)}
              className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
            >
              <FormField label="Display name" htmlFor="fn" error={errors.full_name?.message}>
                <Input
                  id="fn"
                  autoComplete="name"
                  aria-invalid={!!errors.full_name}
                  {...register("full_name")}
                />
              </FormField>

              <Button type="submit" className="w-full sm:w-auto sm:px-5" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Save changes
              </Button>
            </form>
          </FormSection>

          <FormSection
            panel
            title="Shop"
            icon={<Store className="h-4 w-4" />}
            description="Manage your public shop and subscription."
          >
            <GroupedList className="lg:-mx-4 lg:rounded-none lg:bg-transparent lg:shadow-none">
              <GroupedListItem inset={32} className="p-0">
                <SettingsLink
                  to="/shop"
                  icon={Store}
                  title="Shop profile"
                  description="Details, location, hours, and shop status."
                />
              </GroupedListItem>

              <GroupedListItem inset={32} className="p-0">
                <SettingsLink
                  to="/pricing"
                  icon={Crown}
                  title="Plans"
                  description="View your current plan and Premium options."
                />
              </GroupedListItem>
            </GroupedList>
          </FormSection>

          <FormSection
            panel
            title="Notifications"
            icon={<Bell className="h-4 w-4" />}
            description="Choose which shop alerts need your attention."
          >
            <GroupedList className="lg:-mx-4 lg:rounded-none lg:bg-transparent lg:shadow-none">
              <GroupedListItem className="py-2">
                <div className="flex min-h-14 items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-name text-foreground">Low stock alerts</p>

                    <p className="mt-0.5 text-meta text-muted-foreground">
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
              </GroupedListItem>

              <GroupedListItem inset={32} className="p-0">
                <SettingsLink to="/notifications" icon={Bell} title="View notifications" />
              </GroupedListItem>
            </GroupedList>
          </FormSection>

          <FormSection
            panel
            title="Security & access"
            icon={<ShieldCheck className="h-4 w-4" />}
            description="Manage password access and your current session."
          >
            <GroupedList className="lg:-mx-4 lg:rounded-none lg:bg-transparent lg:shadow-none">
              <GroupedListItem inset={32} className="p-0">
                <SettingsAction icon={KeyRound} title="Change password" onClick={sendResetEmail} />
              </GroupedListItem>

              <GroupedListItem inset={32} className="p-0">
                <SettingsAction icon={LogOut} title="Log out" onClick={signOut} />
              </GroupedListItem>
            </GroupedList>
          </FormSection>

          <FormSection
            panel
            className="lg:col-span-2"
            title="Deactivate account"
            icon={<Trash2 className="h-4 w-4" />}
            description="Deactivating your account hides your profile and shop until you choose to reactivate."
          >
            <div>
              <Button
                type="button"
                variant="destructiveGhost"
                className="w-full bg-destructive-soft sm:w-auto"
                onClick={() => setConfirmDeactivate(true)}
              >
                <Trash2 aria-hidden />
                Deactivate account
              </Button>
            </div>
          </FormSection>
        </div>

        <p className="mt-8 text-center text-[12px] text-foreground-tertiary lg:mt-6 lg:text-left">
          Partrove Shop Manager · v0.1.0
        </p>
      </div>

      <AlertDialog open={confirmDeactivate} onOpenChange={setConfirmDeactivate}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate account?</AlertDialogTitle>

            <AlertDialogDescription>
              Your profile will be deactivated, your shop will be hidden from Customers, and you
              will be signed out. Your account and data are not permanently deleted. You can
              reactivate your account the next time you sign in. After reactivation, your shop will
              remain hidden until you reopen it from Shop Profile.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deactivating}>Cancel</AlertDialogCancel>

            <AlertDialogAction
              variant="destructive"
              onClick={deactivateAccount}
              disabled={deactivating}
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

const rowClass =
  "group flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-card px-4 py-3 text-left transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

function SettingsLink({
  to,
  icon: Icon,
  title,
  description,
}: {
  to: "/shop" | "/pricing" | "/notifications";
  icon: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <Link to={to} className={rowClass}>
      <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden />

      <span className="min-w-0 flex-1">
        <span className="block text-name text-foreground">{title}</span>

        {description && (
          <span className="block text-meta text-muted-foreground">{description}</span>
        )}
      </span>

      <ChevronRight
        className="h-4 w-4 shrink-0 text-foreground-tertiary transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}

function SettingsAction({
  icon: Icon,
  title,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className={rowClass}>
      <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden />

      <span className="min-w-0 flex-1 text-name text-foreground">{title}</span>
    </button>
  );
}
