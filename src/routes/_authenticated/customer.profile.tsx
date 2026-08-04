import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, KeyRound, Loader2, LogOut } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useUnreadCount } from "@/hooks/useNotifications";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { FormField } from "@/components/FormField";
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
    if (profile) setNotify(profile.low_stock_notifications);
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
    if (!user) return;
    setNotify(checked);
    const { error } = await supabase.from("profiles").update({ low_stock_notifications: checked }).eq("id", user.id);
    if (error) { toast.error(error.message); setNotify(!checked); return; }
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
    <div className="flex flex-col">
      <header className="border-b border-border bg-card px-4 py-4">
        <h1 className="text-xl font-bold">Profile</h1>
      </header>
      <div className="flex flex-col gap-4 p-4">
        <Card className="p-4">
          <p className="meta-label">Email</p>
          <p className="mt-1 break-all text-sm font-semibold">{user?.email}</p>
          <p className="meta-label mt-3">Account type</p>
          <p className="mt-1 text-sm font-semibold">Rider</p>
        </Card>

        <Card className="p-4">
          <form onSubmit={handleSubmit(onSaveName)} className="space-y-3">
            <FormField label="Full name" error={errors.full_name?.message}>
              <Input {...register("full_name")} />
            </FormField>
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save
            </Button>
          </form>
        </Card>

        <Card className="flex items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold">Stock alerts</p>
            <p className="mt-0.5 text-[13px] text-muted-foreground">New stock from favorite shops</p>
          </div>
          <Switch checked={notify} onCheckedChange={onToggleNotify} className="shrink-0" />
        </Card>

        <div className="flex flex-col gap-2">
          <Button asChild variant="outline" className="w-full justify-start gap-2">
            <Link to="/notifications">
              <Bell className="h-4 w-4" />
              Notifications {unread > 0 && <span className="ml-auto rounded-full bg-primary px-2 text-[10px] font-bold text-primary-foreground">{unread > 9 ? "9+" : unread}</span>}
            </Link>
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2" onClick={onSendReset}>
            <KeyRound className="h-4 w-4" /> Change password
          </Button>
        </div>

        <Button
          variant="outline"
          className="w-full justify-center gap-2 border-destructive/40 text-destructive hover:bg-destructive-soft hover:text-destructive"
          onClick={onSignOut}
        >
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </div>
    </div>
  );
}
