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
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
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
      { property: "og:description", content: "Manage your account, notifications, and shop settings." },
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
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (profile) setNotify(profile.low_stock_notifications);
  }, [profile]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(nameSchema),
  });
  useEffect(() => { if (profile) reset({ full_name: profile.full_name }); }, [profile, reset]);

  async function saveName(v: { full_name: string }) {
    const { error } = await supabase.from("profiles").update({ full_name: v.full_name }).eq("id", profile!.id);
    if (error) return toast.error(error.message);
    toast.success("Name updated");
    qc.invalidateQueries({ queryKey: ["profile"] });
  }

  async function toggleNotify(v: boolean) {
    setNotify(v);
    const { error } = await supabase.from("profiles").update({ low_stock_notifications: v }).eq("id", profile!.id);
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

  async function deleteAccount() {
    // We can't delete auth.users from the client; sign out + deactivate profile as best-effort.
    if (!profile) return;
    await supabase.from("profiles").update({ is_active: false }).eq("id", profile.id);
    await signOut();
  }

  return (
    <AppShell title="Settings">
      <div className="space-y-5 px-4 py-4">
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase text-muted-foreground">Profile</p>
          <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">Account type</p>
          <p className="mt-1 text-sm font-medium">{profile?.role === "shop_owner" ? "Shop Owner" : "Rider"}</p>
          <form onSubmit={handleSubmit(saveName)} className="mt-3 space-y-3">
            <FormField label="Display name" htmlFor="fn" error={errors.full_name?.message}>
              <Input id="fn" {...register("full_name")} />
            </FormField>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-3 w-3 animate-spin" />}
              Save
            </Button>
          </form>
        </Card>

        {profile?.role === "shop_owner" && (
          <Card className="p-4">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Shop</p>
            <div className="mt-3 space-y-2">
              <Button asChild variant="outline" className="w-full justify-start gap-2">
                <Link to="/shop"><Store className="h-4 w-4" /> Edit shop profile</Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start gap-2">
                <Link to="/pricing"><Crown className="h-4 w-4" /> My plan</Link>
              </Button>
            </div>
          </Card>
        )}

        <Card className="p-4">
          <p className="text-xs font-semibold uppercase text-muted-foreground">Notifications</p>
          <Button asChild variant="outline" className="mt-3 w-full justify-start gap-2">
            <Link to="/notifications"><Bell className="h-4 w-4" /> View notifications</Link>
          </Button>
          <div className="mt-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Low stock alerts</p>
              <p className="text-xs text-muted-foreground">Get notified when parts run low.</p>
            </div>
            <Switch checked={notify} onCheckedChange={toggleNotify} />
          </div>
        </Card>

        <Card className="p-4">
          <p className="text-xs font-semibold uppercase text-muted-foreground">Account</p>
          <div className="mt-3 space-y-2">
            <Button variant="outline" className="w-full justify-start gap-2" onClick={sendResetEmail}>
              <KeyRound className="h-4 w-4" /> Change password
            </Button>
            <Button variant="outline" className="w-full justify-start gap-2" onClick={signOut}>
              <LogOut className="h-4 w-4" /> Log out
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-2 text-destructive hover:text-destructive"
              onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-4 w-4" /> Delete account
            </Button>
          </div>
        </Card>

        <p className="pt-4 text-center text-xs text-muted-foreground">PartsPH · v0.1.0</p>
      </div>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete account?</AlertDialogTitle>
            <AlertDialogDescription>
              This will deactivate your profile and sign you out. Contact support to fully remove your data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={deleteAccount} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}