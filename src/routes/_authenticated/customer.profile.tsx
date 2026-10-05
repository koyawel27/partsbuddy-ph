import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Bell,
  Camera,
  ChevronRight,
  KeyRound,
  Loader2,
  LogOut,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { SignedImage } from "@/components/customer/SignedImage";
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
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useProfile, useSession } from "@/hooks/useAuth";
import { useUnreadCount } from "@/hooks/useNotifications";
import { supabase } from "@/integrations/supabase/client";
import { cleanupUserFiles, uploadUserFile, validateImage } from "@/lib/storage";

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Enter at least 2 characters").max(50),

  phone: z.string().trim().max(30, "Phone number is too long"),

  province: z.string().trim().max(100, "Province is too long"),

  city_municipality: z.string().trim().max(100, "City or municipality is too long"),

  barangay: z.string().trim().max(100, "Barangay is too long"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

function optionalText(value: string) {
  const trimmed = value.trim();

  return trimmed ? trimmed : null;
}

export const Route = createFileRoute("/_authenticated/customer/profile")({
  head: () => ({
    meta: [
      {
        title: "Profile — PartsPH",
      },
      {
        name: "description",
        content: "Manage your PartsPH Rider account.",
      },
      {
        property: "og:title",
        content: "Profile — PartsPH",
      },
      {
        property: "og:description",
        content: "Manage your PartsPH Rider account.",
      },
      {
        name: "robots",
        content: "noindex",
      },
    ],
  }),

  component: CustomerProfile,
});

function CustomerProfile() {
  const { user } = useSession();

  const { data: profile } = useProfile();

  const qc = useQueryClient();

  const navigate = useNavigate();

  const unread = useUnreadCount();

  const avatarInput = useRef<HTMLInputElement>(null);

  const [notify, setNotify] = useState(true);

  const [avatarBusy, setAvatarBusy] = useState(false);

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [confirmDeactivate, setConfirmDeactivate] = useState(false);

  const [deactivating, setDeactivating] = useState(false);

  useEffect(() => {
    if (profile) {
      setNotify(profile.notification_prefs?.new_stock !== false);
    }
  }, [profile]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),

    defaultValues: {
      full_name: "",
      phone: "",
      province: "",
      city_municipality: "",
      barangay: "",
    },
  });

  useEffect(() => {
    if (!profile) {
      return;
    }

    reset({
      full_name: profile.full_name ?? "",

      phone: profile.phone ?? "",

      province: profile.province ?? "",

      city_municipality: profile.city_municipality ?? "",

      barangay: profile.barangay ?? "",
    });
  }, [profile, reset]);

  async function onSaveProfile(values: ProfileFormValues) {
    if (!user) {
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: values.full_name.trim(),

        phone: optionalText(values.phone),

        province: optionalText(values.province),

        city_municipality: optionalText(values.city_municipality),

        barangay: optionalText(values.barangay),
      })
      .eq("id", user.id);

    if (error) {
      toast.error(error.message);

      return;
    }

    await qc.invalidateQueries({
      queryKey: ["profile"],
    });

    toast.success("Profile updated");
  }

  async function onAvatarSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (avatarInput.current) {
      avatarInput.current.value = "";
    }

    if (!file || !user || !profile || avatarBusy) {
      return;
    }

    const validationError = validateImage(file);

    if (validationError) {
      toast.error(validationError);

      return;
    }

    const preview = URL.createObjectURL(file);

    setAvatarPreview(preview);

    setAvatarBusy(true);

    let uploadedPath: string | null = null;

    try {
      uploadedPath = await uploadUserFile("profile-avatars", user.id, file);

      const { error } = await supabase
        .from("profiles")
        .update({
          avatar_url: uploadedPath,
        })
        .eq("id", user.id);

      if (error) {
        await cleanupUserFiles("profile-avatars", user.id, [uploadedPath]);

        throw error;
      }

      const previousAvatar = profile.avatar_url;

      await qc.invalidateQueries({
        queryKey: ["profile"],
      });

      if (previousAvatar && previousAvatar !== uploadedPath) {
        await cleanupUserFiles("profile-avatars", user.id, [previousAvatar]);
      }

      toast.success("Profile photo updated");
    } catch (error) {
      console.error("[customer-profile] avatar upload failed", error);

      toast.error("Couldn't update your profile photo. Try again.");
    } finally {
      setAvatarBusy(false);

      setAvatarPreview(null);

      URL.revokeObjectURL(preview);
    }
  }

  async function onRemoveAvatar() {
    if (!user || !profile?.avatar_url || avatarBusy) {
      return;
    }

    const previousAvatar = profile.avatar_url;

    setAvatarBusy(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          avatar_url: null,
        })
        .eq("id", user.id);

      if (error) {
        throw error;
      }

      await qc.invalidateQueries({
        queryKey: ["profile"],
      });

      await cleanupUserFiles("profile-avatars", user.id, [previousAvatar]);

      toast.success("Profile photo removed");
    } catch (error) {
      console.error("[customer-profile] avatar removal failed", error);

      toast.error("Couldn't remove your profile photo. Try again.");
    } finally {
      setAvatarBusy(false);
    }
  }

  async function onToggleNotify(checked: boolean) {
    if (!user || !profile) {
      return;
    }

    const previous = notify;

    setNotify(checked);

    const nextPrefs = {
      ...profile.notification_prefs,
      new_stock: checked,
    };

    const { error } = await supabase
      .from("profiles")
      .update({
        notification_prefs: nextPrefs,
      })
      .eq("id", user.id);

    if (error) {
      toast.error(error.message);

      setNotify(previous);

      return;
    }

    qc.invalidateQueries({
      queryKey: ["profile"],
    });
  }

  async function onSendReset() {
    if (!user?.email) {
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      toast.error(error.message);

      return;
    }

    toast.success("Reset link sent to your email");
  }

  async function onSignOut() {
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

  async function onDeactivateAccount() {
    if (!user || deactivating) {
      return;
    }

    setDeactivating(true);

    const { error } = await supabase.rpc("deactivate_my_account");

    if (error) {
      setDeactivating(false);

      toast.error("Couldn't deactivate your account. Try again.");

      return;
    }

    await onSignOut();
  }

  return (
    <div className="flex flex-col pb-6">
      <header className="border-b border-border bg-card px-4 pb-4 pt-5 md:px-6 md:pb-5 md:pt-6 lg:pb-4 lg:pt-5">
        <div className="flex items-start justify-between gap-3">
          <p className="pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
            Rider account
          </p>

          <div className="lg:hidden">
            <CustomerNotificationButton />
          </div>
        </div>

        <h1 className="mt-1 text-xl font-extrabold tracking-tight md:text-2xl">Profile</h1>

        <p className="mt-1 max-w-lg text-[12px] leading-relaxed text-muted-foreground md:text-[13px]">
          Manage your Rider information, location, and account settings.
        </p>
      </header>

      <div className="px-4 py-4 md:px-6 md:py-6 lg:px-8 lg:pb-8 lg:pt-6">
        <section className="border-b border-border pb-5 md:rounded-2xl md:border md:bg-card md:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-border bg-primary-soft">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Profile photo preview"
                    className="h-full w-full object-cover"
                  />
                ) : profile?.avatar_url ? (
                  <SignedImage
                    bucket="profile-avatars"
                    path={profile.avatar_url}
                    alt={`${profile.full_name || "Rider"} profile photo`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-primary">
                    <UserRound className="h-8 w-8" />
                  </div>
                )}

                {avatarBusy && (
                  <div className="absolute inset-0 grid place-items-center bg-background/70">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-extrabold">
                  {profile?.full_name || "Rider"}
                </p>

                <p className="mt-1 truncate text-[12px] text-muted-foreground">{user?.email}</p>

                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-primary">
                  Rider
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 lg:items-end">
              <div className="flex flex-wrap justify-center gap-2 md:justify-start lg:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={avatarBusy}
                  onClick={() => avatarInput.current?.click()}
                  className="gap-2"
                >
                  <Camera className="h-4 w-4" />

                  {profile?.avatar_url ? "Change photo" : "Add photo"}
                </Button>

                {profile?.avatar_url && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={avatarBusy}
                    onClick={onRemoveAvatar}
                    className="gap-2 border-destructive/30 text-destructive hover:bg-destructive-soft hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-muted-foreground lg:text-right">
                JPEG, PNG, or WebP up to 5MB. Your profile photo is kept private to your account for
                now.
              </p>
            </div>
          </div>

          <input
            ref={avatarInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={onAvatarSelected}
          />
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6 xl:gap-8">
          <div className="min-w-0">
            <section className="py-5 md:rounded-2xl md:border md:bg-card md:p-5">
              <div className="mb-4">
                <h2 className="section-title">Personal details</h2>

                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  Contact and general location details are private account information.
                </p>
              </div>

              <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                  <FormField label="Full name" error={errors.full_name?.message}>
                    <Input {...register("full_name")} autoComplete="name" />
                  </FormField>

                  <FormField label="Phone number (optional)" error={errors.phone?.message}>
                    <Input
                      {...register("phone")}
                      type="tel"
                      autoComplete="tel"
                      placeholder="e.g. 0917 123 4567"
                    />
                  </FormField>
                </div>

                <FormField label="Email">
                  <Input
                    value={user?.email ?? ""}
                    readOnly
                    className="bg-muted/50 text-muted-foreground"
                  />
                </FormField>

                <div className="border-t border-border pt-4">
                  <p className="mb-3 text-[12px] font-bold text-foreground">General location</p>

                  <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                    <FormField label="Province" error={errors.province?.message}>
                      <Input
                        {...register("province")}
                        autoComplete="address-level1"
                        placeholder="e.g. Bulacan"
                      />
                    </FormField>

                    <FormField
                      label="City / Municipality"
                      error={errors.city_municipality?.message}
                    >
                      <Input
                        {...register("city_municipality")}
                        autoComplete="address-level2"
                        placeholder="e.g. Malolos City"
                      />
                    </FormField>
                  </div>

                  <div className="mt-4">
                    <FormField label="Barangay (optional)" error={errors.barangay?.message}>
                      <Input {...register("barangay")} placeholder="e.g. Longos" />
                    </FormField>
                  </div>

                  <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                    PartsPH does not require your street or house address. Your current device
                    location is still used separately when you choose nearby search.
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-11 w-full rounded-lg"
                >
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save changes
                </Button>
              </form>
            </section>
          </div>

          <div className="min-w-0 space-y-5">
            <section className="border-y border-border py-4 md:rounded-2xl md:border md:bg-card md:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                Preferences
              </p>

              <div className="mt-2 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[14px] font-bold">Part availability alerts</p>

                  <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                    Get updates about new stock and part availability from shops you save.
                  </p>
                </div>

                <Switch
                  checked={notify}
                  onCheckedChange={onToggleNotify}
                  className="shrink-0"
                  aria-label="Part availability alerts"
                />
              </div>
            </section>

            <section className="md:rounded-2xl md:border md:bg-card md:p-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                  Account
                </p>

                <h2 className="mt-1 section-title">Account & security</h2>
              </div>

              <div className="mt-3 border-y border-border">
                <Link
                  to="/customer/notifications"
                  className="flex min-h-[58px] items-center gap-3 border-b border-border py-3 text-left transition-colors hover:bg-surface-muted/40 active:bg-primary-soft/40"
                >
                  <Bell className="h-4.5 w-4.5 shrink-0 text-primary" />

                  <span className="min-w-0 flex-1 text-[14px] font-bold">Notifications</span>

                  {unread > 0 && (
                    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}

                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </Link>

                <button
                  type="button"
                  onClick={onSendReset}
                  className="flex min-h-[58px] w-full items-center gap-3 border-b border-border py-3 text-left transition-colors hover:bg-surface-muted/40 active:bg-primary-soft/40"
                >
                  <KeyRound className="h-4.5 w-4.5 shrink-0 text-primary" />

                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-bold">Change password</span>

                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      Send a reset link to your email
                    </span>
                  </span>

                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmDeactivate(true)}
                  className="flex min-h-[58px] w-full items-center gap-3 py-3 text-left text-destructive transition-colors hover:bg-destructive-soft/60 lg:hidden"
                >
                  <Trash2 className="h-4.5 w-4.5 shrink-0" />

                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-bold">Deactivate account</span>

                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      Disable your PartsPH account and sign out
                    </span>
                  </span>

                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>

                <button
                  type="button"
                  onClick={onSignOut}
                  className="hidden min-h-[58px] w-full items-center gap-3 py-3 text-left transition-colors hover:bg-surface-muted/40 lg:flex"
                >
                  <LogOut className="h-4.5 w-4.5 shrink-0 text-primary" />

                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-bold">Sign out</span>

                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      End your session on this device
                    </span>
                  </span>
                </button>
              </div>
            </section>

            <section className="hidden overflow-hidden rounded-2xl border border-destructive/30 lg:block">
              <div className="border-b border-destructive/20 bg-destructive-soft/50 px-5 py-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-destructive">
                  Danger zone
                </p>
              </div>

              <button
                type="button"
                onClick={() => setConfirmDeactivate(true)}
                className="flex min-h-[58px] w-full items-center gap-3 bg-card px-5 py-3 text-left text-destructive transition-colors hover:bg-destructive-soft/60"
              >
                <Trash2 className="h-4.5 w-4.5 shrink-0" />

                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-bold">Deactivate account</span>

                  <span className="mt-0.5 block text-[11px] text-destructive/70">
                    Disable your PartsPH account and sign out. You can reactivate by signing in.
                  </span>
                </span>

                <ChevronRight className="h-4 w-4 shrink-0 text-destructive/60" />
              </button>
            </section>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-destructive/30 text-[13px] font-bold text-destructive transition-colors hover:bg-destructive-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      <AlertDialog open={confirmDeactivate} onOpenChange={setConfirmDeactivate}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate your account?</AlertDialogTitle>

            <AlertDialogDescription>
              Your Rider account will be disabled and you will be signed out. Your account and data
              are not permanently deleted. You can reactivate your account the next time you sign
              in.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deactivating}>Cancel</AlertDialogCancel>

            <AlertDialogAction
              onClick={onDeactivateAccount}
              disabled={deactivating}
              className="bg-destructive text-destructive-foreground"
            >
              {deactivating && <Loader2 className="h-4 w-4 animate-spin" />}
              Deactivate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
