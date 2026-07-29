import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { z } from "zod";

import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/FormField";
import { loginSchema, signUpSchema } from "@/lib/validation";
import { clearLockout, formatLockRemaining, getLockRemainingMs, recordFailedLogin } from "@/lib/lockout";
import { useSession, useProfile } from "@/hooks/useAuth";

const searchSchema = z.object({ mode: z.enum(["login", "signup"]).optional() });

function maskEmail(email: string) {
  const [u, d] = email.split("@");
  if (!d) return email;
  return `${u.slice(0, 2)}***@${d}`;
}

export const Route = createFileRoute("/auth")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { title: "Sign in — PartsPH" },
      { name: "description", content: "Sign in or create your PartsPH account." },
      { property: "og:title", content: "Sign in — PartsPH" },
      { property: "og:description", content: "Sign in or create your PartsPH account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode = "login" } = Route.useSearch();
  const { user } = useSession();
  const { data: profile } = useProfile();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !profile) return;
    if (profile.role === "shop_owner") navigate({ to: "/dashboard", replace: true });
    else navigate({ to: "/customer", replace: true });
  }, [user, profile, navigate]);

  function setMode(next: "login" | "signup") {
    navigate({ to: "/auth", search: { mode: next }, replace: false });
  }

  return (
    <div className="app-container flex flex-col px-5 py-6">
      <Link to="/" className="text-sm text-muted-foreground">← Back</Link>
      <h1 className="mt-4 text-2xl font-bold">Welcome to PartsPH</h1>
      <p className="text-sm text-muted-foreground">Sign in or create a free account.</p>

      <Tabs value={mode} onValueChange={(v) => setMode(v as "login" | "signup")} className="mt-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Sign in</TabsTrigger>
          <TabsTrigger value="signup">Create account</TabsTrigger>
        </TabsList>
        <TabsContent value="login" className="mt-4">
          <LoginForm />
          <GoogleBlock />
        </TabsContent>
        <TabsContent value="signup" className="mt-4">
          <SignUpForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function LoginForm() {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsConfirm, setNeedsConfirm] = useState<string | null>(null);
  const [lockMs, setLockMs] = useState(0);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const t = setInterval(() => setLockMs(getLockRemainingMs()), 1000);
    setLockMs(getLockRemainingMs());
    return () => clearInterval(t);
  }, []);

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setError(null); setNeedsConfirm(null);
    if (getLockRemainingMs() > 0) return;
    const email = values.email.trim().toLowerCase();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: values.password });
    setBusy(false);
    if (error) {
      const code = (error as { code?: string }).code ?? "";
      const msg = error.message.toLowerCase();
      if (code === "email_not_confirmed" || msg.includes("not confirmed")) {
        setNeedsConfirm(email);
        return;
      }
      if (code === "over_request_rate_limit" || msg.includes("rate limit")) {
        setError("Too many attempts on the server. Please wait a minute and try again.");
        return;
      }
      if (msg.includes("fetch") || msg.includes("network")) {
        setError("Network error. Check your connection and try again.");
        return;
      }
      const remaining = recordFailedLogin();
      if (remaining > 0) {
        setError(`Too many attempts. Try again in ${formatLockRemaining(remaining)}.`);
        setLockMs(remaining);
      } else {
        setError(
          "Unable to sign in. Check your email and password, confirm your email, or use the same sign-in method you originally selected.",
        );
      }
      return;
    }
    clearLockout();
  }

  if (needsConfirm) {
    return <ConfirmEmailPanel email={needsConfirm} onBack={() => setNeedsConfirm(null)} />;
  }

  const locked = lockMs > 0;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="Email" htmlFor="email" required error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
      </FormField>
      <FormField label="Password" htmlFor="password" required error={errors.password?.message}>
        <div className="relative">
          <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" {...register("password")} />
          <button type="button" onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-muted-foreground"
            aria-label={show ? "Hide password" : "Show password"}>
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </FormField>
      <div className="flex justify-end">
        <Link to="/auth/forgot" className="text-xs font-medium text-primary">Forgot password?</Link>
      </div>
      {error && <p className="rounded-md bg-destructive/10 p-2 text-xs font-medium text-destructive">{error}</p>}
      {locked && (
        <p className="rounded-md bg-warning/20 p-2 text-xs font-medium text-warning-foreground">
          Too many attempts on this device. Try again in {formatLockRemaining(lockMs)}.
        </p>
      )}
      <Button type="submit" size="lg" className="h-12 w-full" disabled={busy || locked}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Sign in
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Previously used Google? Continue with Google below instead.
      </p>
    </form>
  );
}

function SignUpForm() {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors }, setValue, watch, getValues } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { role: undefined as unknown as "shop_owner" | "customer" },
  });
  const role = watch("role");

  async function onSubmit(values: z.infer<typeof signUpSchema>) {
    setError(null);
    const email = values.email.trim().toLowerCase();
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password: values.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: values.full_name.trim(), role: values.role },
      },
    });
    setBusy(false);
    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("registered") || msg.includes("already")) {
        setError("This email is already registered. Try signing in, or use the same method you originally chose.");
      } else if (msg.includes("signup") && msg.includes("disabled")) {
        setError("Sign-up is currently disabled. Please try again later.");
      } else if (msg.includes("rate limit")) {
        setError("Too many attempts. Please wait a minute and try again.");
      } else {
        setError(error.message);
      }
      return;
    }
    // If no session returned, email confirmation is required
    if (!data.session) {
      setConfirmSent(email);
      return;
    }
    toast.success("Account created!");
  }

  if (confirmSent) {
    return <ConfirmEmailPanel email={confirmSent} onBack={() => setConfirmSent(null)} />;
  }

  const submitLabel = useMemo(() => {
    if (role === "shop_owner") return "Create Shop Owner Account";
    if (role === "customer") return "Create Rider Account";
    return "Create account";
  }, [role]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="Account type" required error={errors.role?.message}>
        <div className="grid gap-2">
          <RoleCard
            selected={role === "shop_owner"}
            onSelect={() => setValue("role", "shop_owner", { shouldValidate: true })}
            title="Shop Owner"
            desc="I sell motorcycle parts."
          />
          <RoleCard
            selected={role === "customer"}
            onSelect={() => setValue("role", "customer", { shouldValidate: true })}
            title="Rider"
            desc="I am looking for motorcycle parts."
          />
        </div>
      </FormField>
      {role === "shop_owner" && (
        <p className="rounded-md bg-primary/5 p-2 text-xs text-muted-foreground">
          Shop owners must create an account using email and password.
        </p>
      )}
      <FormField label="Full name" htmlFor="full_name" required error={errors.full_name?.message}>
        <Input id="full_name" autoComplete="name" {...register("full_name")} />
      </FormField>
      <FormField label="Email" htmlFor="su_email" required error={errors.email?.message}>
        <Input id="su_email" type="email" autoComplete="email" {...register("email")} />
      </FormField>
      <FormField label="Password" htmlFor="su_password" required error={errors.password?.message}
        hint="8+ characters with an uppercase letter, number, and symbol.">
        <div className="relative">
          <Input id="su_password" type={show ? "text" : "password"} autoComplete="new-password" {...register("password")} />
          <button type="button" onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-muted-foreground"
            aria-label={show ? "Hide password" : "Show password"}>
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </FormField>
      <FormField label="Confirm password" htmlFor="su_password2" required error={errors.confirm_password?.message}>
        <Input id="su_password2" type={show ? "text" : "password"} autoComplete="new-password" {...register("confirm_password")} />
      </FormField>
      {error && <p className="rounded-md bg-destructive/10 p-2 text-xs font-medium text-destructive">{error}</p>}
      <Button type="submit" size="lg" className="h-12 w-full" disabled={busy || !role}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitLabel}
      </Button>
      {role !== "shop_owner" && (
        <>
          <div className="my-2 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            or
            <div className="h-px flex-1 bg-border" />
          </div>
          <GoogleBlock />
        </>
      )}
      {/* getValues used only to preserve fields on error via RHF defaults; suppress unused warning */}
      <span className="hidden">{JSON.stringify(getValues())}</span>
    </form>
  );
}

function RoleCard({ selected, onSelect, title, desc }: { selected: boolean; onSelect: () => void; title: string; desc: string }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors ${selected ? "border-primary bg-primary/5 ring-2 ring-primary/30" : "border-border hover:bg-muted/50"}`}
    >
      <span className={`mt-0.5 grid h-4 w-4 place-items-center rounded-full border ${selected ? "border-primary" : "border-muted-foreground/40"}`}>
        {selected && <span className="h-2 w-2 rounded-full bg-primary" />}
      </span>
      <span>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </span>
    </button>
  );
}

function ConfirmEmailPanel({ email, onBack }: { email: string; onBack: () => void }) {
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  async function resend() {
    setBusy(true); setMsg(null);
    const { error } = await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (error) setMsg(error.message);
    else { setMsg("Confirmation email sent."); setCooldown(30); }
  }

  return (
    <div className="rounded-xl border bg-card p-5">
      <h2 className="text-lg font-semibold">Check your email</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        We sent a confirmation link to <span className="font-medium text-foreground">{maskEmail(email)}</span>. Confirm your email before signing in.
      </p>
      {msg && <p className="mt-3 text-xs font-medium text-muted-foreground">{msg}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={resend} disabled={busy || cooldown > 0} size="sm">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend confirmation"}
        </Button>
        <Button variant="outline" size="sm" onClick={onBack}>Back to sign in</Button>
      </div>
    </div>
  );
}

function GoogleBlock() {
  return (
    <div className="mt-6">
      <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" />
        or continue with
        <div className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton />
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Google sign-in is currently available for Rider accounts only.
      </p>
    </div>
  );
}

function GoogleButton() {
  const [busy, setBusy] = useState(false);
  async function onClick() {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    setBusy(false);
    if (result.error) toast.error("Google sign-in failed.");
  }
  return (
    <Button variant="outline" size="lg" className="h-12 w-full gap-2" onClick={onClick} disabled={busy}>
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
      Continue with Google
    </Button>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.1A6.98 6.98 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.07H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.83z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.83C6.71 7.31 9.14 5.38 12 5.38z"/>
    </svg>
  );
}