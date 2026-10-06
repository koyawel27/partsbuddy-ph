import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, ShieldCheck, Store } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";

import { FormField } from "@/components/FormField";
import { Notice } from "@/components/Notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { resetSchema } from "@/lib/validation";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      {
        title: "Set new password — PartsPH",
      },
      {
        name: "description",
        content: "Set a new password for your PartsPH account.",
      },
      {
        property: "og:title",
        content: "Set new password — PartsPH",
      },
      {
        property: "og:description",
        content: "Set a new password for your PartsPH account.",
      },
      {
        name: "robots",
        content: "noindex",
      },
    ],
  }),

  component: ResetPage,
});

function ResetPage() {
  const [busy, setBusy] = useState(false);

  const [show, setShow] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetSchema),
  });

  async function onSubmit(values: z.infer<typeof resetSchema>) {
    setBusy(true);
    setError(null);

    const { error } = await supabase.auth.updateUser({
      password: values.password,
    });

    setBusy(false);

    if (error) {
      setError(error.message);
      return;
    }

    toast.success("Password updated");

    navigate({
      to: "/",
    });
  }

  return (
    <div className="min-h-[100dvh] bg-background lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(560px,1.1fr)]">
      <MobileHeader />

      <DesktopBrandPanel />

      <main className="mx-auto w-full max-w-[480px] px-5 pb-10 lg:flex lg:max-w-none lg:items-center lg:justify-center lg:px-10 lg:py-12 xl:px-16">
        <div className="-mt-6 w-full lg:mt-0 lg:max-w-[560px]">
          <div className="surface-card p-5 shadow-[var(--shadow-raised)] sm:p-6 lg:p-7">
            <div className="hidden lg:block">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                Account security
              </p>
            </div>

            <div className="mb-5 lg:hidden">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">
                <KeyRound className="h-5 w-5" />
              </div>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight">Set a new password</h1>

            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Choose a strong new password for your PartsPH account.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <FormField
                label="New password"
                htmlFor="pw"
                required
                error={errors.password?.message}
                hint="8+ characters with an uppercase letter, number, and symbol."
              >
                <div className="relative">
                  <Input
                    id="pw"
                    type={show ? "text" : "password"}
                    autoComplete="new-password"
                    className="pr-12"
                    {...register("password")}
                  />

                  <button
                    type="button"
                    onClick={() => setShow((current) => !current)}
                    className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={show ? "Hide password" : "Show password"}
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </FormField>

              {error && (
                <Notice tone="error" title="Couldn't update password" description={error} />
              )}

              <Button type="submit" size="lg" className="h-12 w-full" disabled={busy}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Update password
              </Button>
            </form>

            <div className="mt-5 rounded-xl border border-border bg-surface-muted p-4">
              <div className="flex gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

                <p className="text-[13px] leading-relaxed text-muted-foreground">
                  After your password is updated, use the new password the next time you sign in.
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-border pt-5 text-center">
              <Link
                to="/auth"
                search={{
                  mode: "login",
                }}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to sign in
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function MobileHeader() {
  return (
    <header className="bg-primary px-5 pb-10 pt-6 text-primary-foreground lg:hidden">
      <Link
        to="/auth"
        search={{
          mode: "login",
        }}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <div className="mt-6 flex items-center gap-2.5">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-foreground/15 text-primary-foreground">
          <Store className="h-5 w-5" />
        </span>

        <span className="text-xl font-bold tracking-tight">PartsPH</span>
      </div>

      <h1 className="mt-4 text-[26px] font-bold leading-tight tracking-tight">
        Secure your account.
      </h1>

      <p className="mt-1.5 text-sm leading-relaxed text-primary-foreground/80">
        Create a new password to continue using PartsPH.
      </p>
    </header>
  );
}

function DesktopBrandPanel() {
  return (
    <aside className="relative hidden min-h-[100dvh] overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-white/5"
      />

      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-black/10"
      />

      <div className="relative flex h-full flex-1 flex-col px-10 py-10 xl:px-14 xl:py-12">
        <Link
          to="/auth"
          search={{
            mode: "login",
          }}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary-foreground/75 transition-colors hover:text-primary-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>

        <div className="my-auto max-w-[500px] py-12">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-foreground/15 text-primary-foreground">
              <Store className="h-6 w-6" />
            </span>

            <span className="text-2xl font-extrabold tracking-tight">PartsPH</span>
          </div>

          <h2 className="mt-8 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] xl:text-[44px]">
            Choose a new password.
          </h2>

          <p className="mt-5 max-w-[450px] text-base leading-relaxed text-primary-foreground/75">
            Keep your account protected with a strong password that's different from passwords you
            use elsewhere.
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex gap-3">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0" />

              <div>
                <p className="text-sm font-bold">Strong password</p>

                <p className="mt-1 text-[13px] leading-relaxed text-primary-foreground/65">
                  Use at least 8 characters with an uppercase letter, number, and symbol.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-primary-foreground/60">PartsPH account security</p>
      </div>
    </aside>
  );
}
