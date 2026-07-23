import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/FormField";
import { resetSchema } from "@/lib/validation";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set new password — PartsPH" },
      { name: "description", content: "Set a new password for your PartsPH account." },
      { property: "og:title", content: "Set new password — PartsPH" },
      { property: "og:description", content: "Set a new password for your PartsPH account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(resetSchema) });

  async function onSubmit(v: z.infer<typeof resetSchema>) {
    setBusy(true); setError(null);
    const { error } = await supabase.auth.updateUser({ password: v.password });
    setBusy(false);
    if (error) return setError(error.message);
    toast.success("Password updated");
    navigate({ to: "/" });
  }

  return (
    <div className="app-container flex flex-col px-5 py-6">
      <h1 className="mt-4 text-2xl font-bold">Set a new password</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <FormField label="New password" htmlFor="pw" required error={errors.password?.message}
          hint="8+ characters with an uppercase letter, number, and symbol.">
          <Input id="pw" type="password" autoComplete="new-password" {...register("password")} />
        </FormField>
        {error && <p className="text-xs font-medium text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="h-12 w-full" disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          Update password
        </Button>
      </form>
    </div>
  );
}