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
import { useProfile, useSession } from "@/hooks/useAuth";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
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
        title: "Profile — Partrove",
      },
      {
        name: "description",
        content: "Manage your Partrove Customer account.",
      },
      {
        property: "og:title",
        content: "Profile — Partrove",
      },
      {
        property: "og:description",
        content: "Manage your Partrove Customer account.",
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

  // One responsive tree: the desktop-only and phone-only blocks are mounted one at a time.
  const isDesktop = useIsDesktop();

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

  const rowClass =
    "flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-(--duration-quick) hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

  return (
    <div className={cn("flex flex-col pb-6", isDesktop && "rider-desktop-container pb-12 pt-8")}>
      <header className="pt-safe">
        <div
          className={cn(
            "flex items-start justify-between gap-3",
            !isDesktop && "px-4 pt-4 md:px-6",
          )}
        >
          <div className="min-w-0">
            <h1 className="text-title">Account</h1>

            <p className="mt-1 max-w-lg text-meta text-muted-foreground">
              Manage your Customer information, location, and account settings.
            </p>
          </div>

          {!isDesktop && <CustomerNotificationButton />}
        </div>
      </header>

      <div className={cn(isDesktop ? "mt-6" : "px-4 py-4 md:px-6")}>
        <section className="lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-6 lg:rounded-card lg:bg-card lg:p-5 lg:shadow-rest">
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-primary-soft">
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
                  alt={`${profile.full_name || "Customer"} profile photo`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-items-center text-primary">
                  <UserRound aria-hidden className="h-8 w-8" />
                </div>
              )}

              {avatarBusy && (
                <div className="absolute inset-0 grid place-items-center bg-background/70">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="break-words text-[18px] font-title leading-tight">
                {profile?.full_name || "Customer"}
              </p>

              <p className="mt-1 break-all text-meta text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 lg:mt-0">
            <Button
              type="button"
              variant="secondary"
              disabled={avatarBusy}
              onClick={() => avatarInput.current?.click()}
              className="gap-2"
            >
              <Camera />

              {profile?.avatar_url ? "Change photo" : "Add photo"}
            </Button>

            {profile?.avatar_url && (
              <Button
                type="button"
                variant="destructiveGhost"
                disabled={avatarBusy}
                onClick={onRemoveAvatar}
                className="gap-2"
              >
                <Trash2 />
                Remove
              </Button>
            )}
          </div>

          <p className="mt-2 text-meta leading-relaxed text-muted-foreground lg:col-span-2">
            JPEG, PNG, or WebP up to 5MB. Your profile photo is kept private to your account for
            now.
          </p>

          <input
            ref={avatarInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={onAvatarSelected}
          />
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
          <div className="min-w-0">
            {/* Phone: fields sit directly on the page. Tablet and up: a resting card. */}
            <section className="md:rounded-card md:bg-card md:p-5 md:shadow-rest">
              <div className="mb-4">
                <h2 className="section-title">Personal details</h2>

                <p className="mt-1 text-meta leading-relaxed text-muted-foreground">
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
                      placeholder="e.g. +63 917 123 4567"
                    />
                  </FormField>
                </div>

                <FormField label="Email">
                  <Input
                    value={user?.email ?? ""}
                    readOnly
                    aria-readonly
                    className="border-border bg-surface-muted text-muted-foreground"
                  />
                </FormField>

                <div className="pt-2">
                  <h3 className="mb-3 text-name">General location</h3>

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

                  <p className="mt-3 text-meta leading-relaxed text-muted-foreground">
                    Partrove does not require your street or house address. Your current device
                    location is still used separately when you choose nearby search.
                  </p>
                </div>

                <Button type="submit" disabled={isSubmitting} size="lg" className="w-full">
                  {isSubmitting && <Loader2 className="animate-spin" />}
                  Save changes
                </Button>
              </form>
            </section>
          </div>

          <div className="min-w-0 space-y-6">
            <section>
              <h2 className="mb-2 text-label text-muted-foreground">Preferences</h2>

              <GroupedList>
                <GroupedListItem>
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-name">Part availability alerts</p>

                      <p className="mt-1 text-meta leading-relaxed text-muted-foreground">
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
                </GroupedListItem>
              </GroupedList>
            </section>

            <section>
              <h2 className="mb-2 text-label text-muted-foreground">Account &amp; security</h2>

              <GroupedList className="overflow-hidden">
                <GroupedListItem inset={36} className="p-0">
                  <Link to="/customer/notifications" className={rowClass}>
                    <Bell aria-hidden className="h-6 w-6 shrink-0 text-primary" />

                    <span className="min-w-0 flex-1 text-name">Notifications</span>

                    {unread > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                        {unread > 9 ? "9+" : unread}
                      </span>
                    )}

                    <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
                  </Link>
                </GroupedListItem>

                <GroupedListItem inset={36} className="p-0">
                  <button type="button" onClick={onSendReset} className={rowClass}>
                    <KeyRound aria-hidden className="h-6 w-6 shrink-0 text-primary" />

                    <span className="min-w-0 flex-1">
                      <span className="block text-name">Change password</span>

                      <span className="mt-0.5 block text-meta text-muted-foreground">
                        Send a reset link to your email
                      </span>
                    </span>

                    <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
                  </button>
                </GroupedListItem>

                <GroupedListItem inset={36} className="p-0">
                  <button type="button" onClick={onSignOut} className={rowClass}>
                    <LogOut aria-hidden className="h-6 w-6 shrink-0 text-primary" />

                    <span className="min-w-0 flex-1">
                      <span className="block text-name">Sign out</span>

                      <span className="mt-0.5 block text-meta text-muted-foreground">
                        End your session on this device
                      </span>
                    </span>
                  </button>
                </GroupedListItem>

                {!isDesktop && (
                  <GroupedListItem inset={36} className="p-0">
                    <button
                      type="button"
                      onClick={() => setConfirmDeactivate(true)}
                      className={`${rowClass} text-destructive hover:bg-destructive-soft`}
                    >
                      <Trash2 aria-hidden className="h-6 w-6 shrink-0" />

                      <span className="min-w-0 flex-1">
                        <span className="block text-name">Deactivate account</span>

                        <span className="mt-0.5 block text-meta text-muted-foreground">
                          Disable your Partrove account and sign out
                        </span>
                      </span>

                      <ChevronRight
                        aria-hidden
                        className="h-5 w-5 shrink-0 text-muted-foreground"
                      />
                    </button>
                  </GroupedListItem>
                )}
              </GroupedList>
            </section>

            {isDesktop && (
              <section>
                <h2 className="mb-2 text-label text-destructive">Danger zone</h2>

                <GroupedList className="overflow-hidden">
                  <GroupedListItem className="p-0">
                    <button
                      type="button"
                      onClick={() => setConfirmDeactivate(true)}
                      className={`${rowClass} text-destructive hover:bg-destructive-soft`}
                    >
                      <Trash2 aria-hidden className="h-6 w-6 shrink-0" />

                      <span className="min-w-0 flex-1">
                        <span className="block text-name">Deactivate account</span>

                        <span className="mt-0.5 block text-meta text-muted-foreground">
                          Disable your Partrove account and sign out. You can reactivate by signing
                          in.
                        </span>
                      </span>

                      <ChevronRight
                        aria-hidden
                        className="h-5 w-5 shrink-0 text-muted-foreground"
                      />
                    </button>
                  </GroupedListItem>
                </GroupedList>
              </section>
            )}
          </div>
        </div>
      </div>

      <AlertDialog open={confirmDeactivate} onOpenChange={setConfirmDeactivate}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate your account?</AlertDialogTitle>

            <AlertDialogDescription>
              Your Customer account will be disabled and you will be signed out. Your account and
              data are not permanently deleted. You can reactivate your account the next time you
              sign in.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deactivating}>Cancel</AlertDialogCancel>

            <AlertDialogAction
              variant="destructive"
              onClick={onDeactivateAccount}
              disabled={deactivating}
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
