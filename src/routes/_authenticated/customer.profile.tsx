import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, ChevronRight, KeyRound, Loader2, LogOut, UserRound } from "lucide-react";
import { useUnreadCount } from "@/hooks/useNotifications";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/FormField";
import { CustomerNotificationButton } from "@/components/customer/CustomerNotificationButton";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, useSession } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";

const nameSchema = z.object({ full_name: z.string().trim().min(2).max(50) });

export const Route = createFileRoute("/_authenticated/customer/profile")({
  head: () => ({
    meta: [
      { title: "Profile — PartsPH" },
      { name: "description", content: "Manage your PartsPH account." },
      { property: "og:title", content: "Profile — PartsPH" },
      { property: "og:description", content: "Manage your PartsPH account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CustomerProfile,
});

function CustomerProfile() {
  const { user } = useSession();
  const { data: profile } = useProfile();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [notify, setNotify] = useState(true);
  const unread = useUnreadCount();

  useEffect(() => {
    if (profile) setNotify(profile.notification_prefs?.new_stock !== false);
  }, [profile]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(nameSchema), defaultValues: { full_name: "" } });

  useEffect(() => {
    if (profile) reset({ full_name: profile.full_name });
  }, [profile, reset]);

  async function onSaveName(values: z.infer<typeof nameSchema>) {
    if (!user) return;
    const { error } = await supabase.from("profiles").update({ full_name: values.full_name }).eq("id", user.id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["profile"] });
    toast.success("Saved");
  }

  async function onToggleNotify(checked: boolean) {
    if (!user || !profile) return;
    const previous = notify;
    setNotify(checked);
    const nextPrefs = {
      ...profile.notification_prefs,
      new_stock: checked,
    };
    const { error } = await supabase
      .from("profiles")
      .update({ notification_prefs: nextPrefs })
      .eq("id", user.id);
    if (error) {
      toast.error(error.message);
      setNotify(previous);
      return;
    }
    qc.invalidateQueries({ queryKey: ["profile"] });
  }

  async function onSendReset() {
    if (!user?.email) return;
    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Reset link sent to your email");
  }

  async function onSignOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "login" }, replace: true });
  }

  return (
    <div className="flex flex-col pb-6">
      <header className="border-b border-border bg-card px-4 pb-4 pt-5">
        <div className="flex items-start justify-between gap-3">
          <p className="pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">Rider account</p>
          <CustomerNotificationButton />
        </div>
        <h1 className="mt-1 text-xl font-extrabold tracking-tight">Profile</h1>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Keep your account details and Rider updates in one place.
        </p>
      </header>

      <div className="px-4 py-4">
        <section className="flex items-center gap-3 border-b border-border pb-5">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
            <UserRound className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="text-[16px] font-extrabold">{profile?.full_name || "Rider"}</p>
            <p className="mt-1 break-all text-[12px] text-muted-foreground">{user?.email}</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-primary">Rider</p>
          </div>
        </section>

        <section className="py-5">
          <div className="mb-3">
            <h2 className="section-title">Personal details</h2>
            <p className="mt-1 text-[12px] text-muted-foreground">This name appears on your PartsPH account.</p>
          </div>
          <form onSubmit={handleSubmit(onSaveName)} className="space-y-3">
            <FormField label="Full name" error={errors.full_name?.message}>
              <Input {...register("full_name")} />
            </FormField>
            <Button type="submit" disabled={isSubmitting} className="min-h-11 w-full rounded-lg">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save changes
            </Button>
          </form>
        </section>

        <section className="border-y border-border py-4">
          <div className="flex items-center justify-between gap-4">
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

        <section className="py-5">
          <h2 className="section-title">Account</h2>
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
              className="flex min-h-[58px] w-full items-center gap-3 py-3 text-left transition-colors hover:bg-surface-muted/40 active:bg-primary-soft/40"
            >
              <KeyRound className="h-4.5 w-4.5 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-bold">Change password</span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">Send a reset link to your email</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          </div>
        </section>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-destructive/30 text-[13px] font-bold text-destructive transition-colors hover:bg-destructive-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}
