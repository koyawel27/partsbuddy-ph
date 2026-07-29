import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/FormField";
import { forgotSchema } from "@/lib/validation";
import type { z } from "zod";
import { clearLockout } from "@/lib/lockout";

export const Route = createFileRoute("/auth/forgot")({
  head: () => ({
    meta: [
      { title: "Reset password — PartsPH" },
      { name: "description", content: "Reset your PartsPH password by email." },
      { property: "og:title", content: "Reset password — PartsPH" },
      { property: "og:description", content: "Reset your PartsPH password by email." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPage,
});

function ForgotPage() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(forgotSchema) });

  async function onSubmit(v: z.infer<typeof forgotSchema>) {
    setBusy(true); setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(v.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) setError(error.message);
    else { clearLockout(); setSent(true); }
  }

  return (
    <div className="app-container flex flex-col px-5 py-6">
      <Link to="/auth" search={{ mode: "login" }} className="text-sm text-muted-foreground">← Back</Link>
      <h1 className="mt-4 text-2xl font-bold">Forgot password</h1>
      <p className="text-sm text-muted-foreground">We'll email you a reset link.</p>
      {sent ? (
        <div className="mt-8 rounded-xl border bg-card p-6 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-success" />
          <p className="mt-3 text-sm font-medium">Check your inbox for the reset link.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <FormField label="Email" htmlFor="email" required error={errors.email?.message}>
            <Input id="email" type="email" autoComplete="email" {...register("email")} />
          </FormField>
          {error && <p className="text-xs font-medium text-destructive">{error}</p>}
          <Button type="submit" size="lg" className="h-12 w-full" disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Send reset link
          </Button>
        </form>
      )}
    </div>
  );
}