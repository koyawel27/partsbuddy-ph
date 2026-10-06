import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLeft, Loader2, MailCheck, ShieldCheck, Store } from "lucide-react";
import type { z } from "zod";

import { FormField } from "@/components/FormField";
import { Notice } from "@/components/Notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { clearLockout } from "@/lib/lockout";
import { forgotSchema } from "@/lib/validation";

export const Route = createFileRoute("/auth/forgot")({
  head: () => ({
    meta: [
      {
        title: "Reset password — PartsPH",
      },
      {
        name: "description",
        content: "Reset your PartsPH password by email.",
      },
      {
        property: "og:title",
        content: "Reset password — PartsPH",
      },
      {
        property: "og:description",
        content: "Reset your PartsPH password by email.",
      },
      {
        name: "robots",
        content: "noindex",
      },
    ],
  }),

  component: ForgotPage,
});

function ForgotPage() {
  const [sent, setSent] = useState(false);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotSchema),
  });

  async function onSubmit(values: z.infer<typeof forgotSchema>) {
    setBusy(true);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setBusy(false);

    if (error) {
      setError(error.message);
      return;
    }

    clearLockout();
    setSent(true);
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
                Account recovery
              </p>
            </div>

            {!sent ? (
              <>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
                  Forgot your password?
                </h1>

                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Enter the email address connected to your PartsPH account and we'll send you a
                  secure reset link.
                </p>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                  <FormField label="Email" htmlFor="email" required error={errors.email?.message}>
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      {...register("email")}
                    />
                  </FormField>

                  {error && (
                    <Notice tone="error" title="Couldn't send reset link" description={error} />
                  )}

                  <Button type="submit" size="lg" className="h-12 w-full" disabled={busy}>
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Send reset link
                  </Button>
                </form>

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
              </>
            ) : (
              <div className="py-2 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-success-soft text-success">
                  <MailCheck className="h-7 w-7" />
                </div>

                <h1 className="mt-5 text-2xl font-extrabold tracking-tight">Check your inbox</h1>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  If an account exists for that email address, you'll receive a password reset link
                  shortly.
                </p>

                <div className="mt-6 rounded-xl border border-border bg-surface-muted p-4 text-left">
                  <div className="flex gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

                    <div>
                      <p className="text-sm font-semibold">Didn't receive it?</p>

                      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                        Check your spam folder and make sure you entered the same email you use for
                        PartsPH.
                      </p>
                    </div>
                  </div>
                </div>

                <Button asChild variant="outline" size="lg" className="mt-6 w-full">
                  <Link
                    to="/auth"
                    search={{
                      mode: "login",
                    }}
                  >
                    Back to sign in
                  </Link>
                </Button>
              </div>
            )}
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
        Recover your account.
      </h1>

      <p className="mt-1.5 text-sm leading-relaxed text-primary-foreground/80">
        We'll help you securely reset your PartsPH password.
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
            Get back to your account.
          </h2>

          <p className="mt-5 max-w-[450px] text-base leading-relaxed text-primary-foreground/75">
            Reset your password securely and continue searching for parts or managing your shop.
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary-foreground" />

              <div>
                <p className="text-sm font-bold">Secure account recovery</p>

                <p className="mt-1 text-[13px] leading-relaxed text-primary-foreground/65">
                  Password reset links are sent only to the email connected to your account.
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
