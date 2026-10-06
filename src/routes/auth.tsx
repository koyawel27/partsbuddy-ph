import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ArrowLeft, Bike, Eye, EyeOff, Loader2, MapPin, Search, Store } from "lucide-react";
import { z } from "zod";

import { FormField } from "@/components/FormField";
import { Notice } from "@/components/Notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProfile, useSession } from "@/hooks/useAuth";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import {
  clearLockout,
  formatLockRemaining,
  getLockRemainingMs,
  recordFailedLogin,
} from "@/lib/lockout";
import {
  clearGoogleSignupRoleIntent,
  setGoogleSignupRoleIntent,
  type SignupRole,
} from "@/lib/oauth-role-intent";
import { loginSchema, signUpSchema } from "@/lib/validation";

const searchSchema = z.object({
  mode: z.enum(["login", "signup"]).optional(),

  reason: z.enum(["deactivated"]).optional(),
});

function maskEmail(email: string) {
  const [username, domain] = email.split("@");

  if (!domain) {
    return email;
  }

  return `${username.slice(0, 2)}***@${domain}`;
}

export const Route = createFileRoute("/auth")({
  validateSearch: (search) => searchSchema.parse(search),

  head: () => ({
    meta: [
      {
        title: "Sign in — PartsPH",
      },
      {
        name: "description",
        content: "Sign in or create your PartsPH account.",
      },
      {
        property: "og:title",
        content: "Sign in — PartsPH",
      },
      {
        property: "og:description",
        content: "Sign in or create your PartsPH account.",
      },
      {
        name: "robots",
        content: "noindex",
      },
    ],
  }),

  component: AuthRoute,
});

function AuthRoute() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  if (pathname !== "/auth" && pathname !== "/auth/") {
    return <Outlet />;
  }

  return <AuthPage />;
}

function AuthPage() {
  const { mode = "login", reason } = Route.useSearch();

  const { user } = useSession();

  const { data: profile } = useProfile();

  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !profile) {
      return;
    }

    if (!profile.is_active) {
      return;
    }

    if (!profile.role_finalized) {
      return;
    }

    if (profile.role === "shop_owner") {
      navigate({
        to: "/dashboard",
        replace: true,
      });
    } else {
      navigate({
        to: "/customer",
        replace: true,
      });
    }
  }, [user, profile, navigate]);

  function setMode(next: "login" | "signup") {
    navigate({
      to: "/auth",
      search: {
        mode: next,
      },
      replace: false,
    });
  }

  return (
    <div className="min-h-[100dvh] bg-background lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(560px,1.1fr)]">
      <MobileAuthHeader />

      <DesktopBrandPanel />

      <main className="mx-auto w-full max-w-[480px] px-5 pb-10 lg:flex lg:max-w-none lg:items-start lg:justify-center lg:px-10 lg:py-12 xl:px-16">
        <div className="-mt-6 w-full lg:mt-0 lg:max-w-[600px]">
          <div className="surface-card p-4 shadow-[var(--shadow-raised)] sm:p-5 lg:p-6">
            <div className="mb-5 hidden lg:block">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                Welcome to PartsPH
              </p>

              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight">
                {mode === "login" ? "Sign in to your account" : "Create your account"}
              </h1>

              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {mode === "login"
                  ? "Access your saved shops, marketplace tools, or shop dashboard."
                  : "Choose how you'll use PartsPH and finish setting up your account."}
              </p>
            </div>

            {reason === "deactivated" && !user && (
              <Notice
                tone="warning"
                title="Account deactivated"
                description="This account is currently deactivated. Sign in to reactivate it."
              />
            )}

            {user && profile && !profile.is_active ? (
              <ReactivationPanel role={profile.role} />
            ) : user && profile && !profile.role_finalized ? (
              <GoogleRoleChoice />
            ) : (
              <Tabs
                value={mode}
                onValueChange={(value) => setMode(value as "login" | "signup")}
                className={reason === "deactivated" ? "mt-4" : undefined}
              >
                <TabsList className="grid h-11 w-full grid-cols-2 rounded-xl bg-surface-muted p-1">
                  <TabsTrigger
                    value="login"
                    className="rounded-lg text-[13px] font-semibold data-[state=active]:bg-card data-[state=active]:text-primary"
                  >
                    Sign in
                  </TabsTrigger>

                  <TabsTrigger
                    value="signup"
                    className="rounded-lg text-[13px] font-semibold data-[state=active]:bg-card data-[state=active]:text-primary"
                  >
                    Create account
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="mt-5">
                  <LoginForm />
                  <GoogleBlock />
                </TabsContent>

                <TabsContent value="signup" className="mt-5">
                  <SignUpForm />
                </TabsContent>
              </Tabs>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function MobileAuthHeader() {
  return (
    <header className="bg-primary px-5 pb-10 pt-6 text-primary-foreground lg:hidden">
      <Link
        to="/"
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
        Motorcycle parts, found nearby.
      </h1>

      <p className="mt-1.5 text-sm leading-relaxed text-primary-foreground/80">
        Sign in or create a free account to start searching or selling.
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
          to="/"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary-foreground/75 transition-colors hover:text-primary-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="mt-14 max-w-[520px]">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-foreground/15 text-primary-foreground">
              <Store className="h-6 w-6" />
            </span>

            <span className="text-2xl font-extrabold tracking-tight">PartsPH</span>
          </div>

          <h2 className="mt-8 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] xl:text-[44px]">
            Find the right motorcycle part without the endless searching.
          </h2>

          <p className="mt-5 max-w-[470px] text-base leading-relaxed text-primary-foreground/75">
            Connect Riders with nearby motorcycle parts shops and give Shop Owners a simple way to
            manage and showcase inventory.
          </p>

          <div className="mt-9 space-y-4">
            <BrandPoint
              icon={Search}
              title="Search local inventory"
              description="Find available motorcycle parts from shops near you."
            />

            <BrandPoint
              icon={MapPin}
              title="Discover nearby shops"
              description="See shop locations, contact options, and available listings."
            />

            <BrandPoint
              icon={Store}
              title="Manage your shop"
              description="List parts, monitor stock, and track Rider activity from one dashboard."
            />
          </div>
        </div>

        <div className="relative mt-auto pt-12 text-xs text-primary-foreground/60">
          Built for Riders and motorcycle parts shops in the Philippines.
        </div>
      </div>
    </aside>
  );
}

function BrandPoint({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Store;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-3.5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10">
        <Icon className="h-4.5 w-4.5" />
      </span>

      <div>
        <p className="text-sm font-bold">{title}</p>

        <p className="mt-0.5 max-w-[390px] text-[13px] leading-relaxed text-primary-foreground/65">
          {description}
        </p>
      </div>
    </div>
  );
}

function LoginForm() {
  const [show, setShow] = useState(false);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [needsConfirm, setNeedsConfirm] = useState<string | null>(null);

  const [lockMs, setLockMs] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const timer = setInterval(() => setLockMs(getLockRemainingMs()), 1000);

    setLockMs(getLockRemainingMs());

    return () => clearInterval(timer);
  }, []);

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setError(null);
    setNeedsConfirm(null);

    if (getLockRemainingMs() > 0) {
      return;
    }

    const email = values.email.trim().toLowerCase();

    setBusy(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: values.password,
    });

    setBusy(false);

    if (error) {
      const code =
        (
          error as {
            code?: string;
          }
        ).code ?? "";

      const message = error.message.toLowerCase();

      if (code === "email_not_confirmed" || message.includes("not confirmed")) {
        setNeedsConfirm(email);
        return;
      }

      if (code === "over_request_rate_limit" || message.includes("rate limit")) {
        setError("Too many attempts on the server. Please wait a minute and try again.");
        return;
      }

      if (message.includes("fetch") || message.includes("network")) {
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
      <p className="text-center text-[13px] font-medium text-foreground/80 lg:text-left">
        Riders and Shop Owners use the same sign in.
      </p>

      <FormField label="Email" htmlFor="email" required error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
      </FormField>

      <FormField label="Password" htmlFor="password" required error={errors.password?.message}>
        <div className="relative">
          <Input
            id="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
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

      <div className="flex justify-end">
        <Link to="/auth/forgot" className="text-[13px] font-semibold text-primary hover:underline">
          Forgot password?
        </Link>
      </div>

      {error && <Notice tone="error" title="Unable to sign in" description={error} />}

      {locked && (
        <Notice
          tone="warning"
          title="Too many attempts on this device"
          description={`Try again in ${formatLockRemaining(lockMs)}.`}
        />
      )}

      <Button type="submit" size="lg" className="w-full" disabled={busy || locked}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Sign in
      </Button>

      <p className="text-center text-[13px] font-medium text-foreground/80">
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

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(signUpSchema),

    defaultValues: {
      role: undefined as unknown as "shop_owner" | "customer",
    },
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

        data: {
          full_name: values.full_name.trim(),
          role: values.role,
        },
      },
    });

    setBusy(false);

    if (error) {
      const message = error.message.toLowerCase();

      if (message.includes("registered") || message.includes("already")) {
        setError(
          "This email is already registered. Try signing in, or use the same method you originally chose.",
        );
      } else if (message.includes("signup") && message.includes("disabled")) {
        setError("Sign-up is currently disabled. Please try again later.");
      } else if (message.includes("rate limit")) {
        setError("Too many attempts. Please wait a minute and try again.");
      } else {
        setError(error.message);
      }

      return;
    }

    if (!data.session) {
      setConfirmSent(email);
      return;
    }

    toast.success("Account created!");
  }

  if (confirmSent) {
    return <ConfirmEmailPanel email={confirmSent} onBack={() => setConfirmSent(null)} />;
  }

  let submitLabel = "Create account";

  if (role === "shop_owner") {
    submitLabel = "Create Shop Owner Account";
  }

  if (role === "customer") {
    submitLabel = "Create Rider Account";
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormField label="Account type" required error={errors.role?.message}>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <RoleCard
            selected={role === "shop_owner"}
            onSelect={() =>
              setValue("role", "shop_owner", {
                shouldValidate: true,
              })
            }
            icon={Store}
            title="Shop Owner"
            desc="I sell motorcycle parts."
          />

          <RoleCard
            selected={role === "customer"}
            onSelect={() =>
              setValue("role", "customer", {
                shouldValidate: true,
              })
            }
            icon={Bike}
            title="Rider"
            desc="I am looking for motorcycle parts."
          />
        </div>
      </FormField>

      <div className="grid gap-4 xl:grid-cols-2">
        <FormField label="Full name" htmlFor="full_name" required error={errors.full_name?.message}>
          <Input id="full_name" autoComplete="name" {...register("full_name")} />
        </FormField>

        <FormField label="Email" htmlFor="su_email" required error={errors.email?.message}>
          <Input id="su_email" type="email" autoComplete="email" {...register("email")} />
        </FormField>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <FormField
          label="Password"
          htmlFor="su_password"
          required
          error={errors.password?.message}
          hint="8+ characters with an uppercase letter, number, and symbol."
        >
          <div className="relative">
            <Input
              id="su_password"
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

        <FormField
          label="Confirm password"
          htmlFor="su_password2"
          required
          error={errors.confirm_password?.message}
        >
          <Input
            id="su_password2"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            {...register("confirm_password")}
          />
        </FormField>
      </div>

      {error && <Notice tone="error" title="Could not create your account" description={error} />}

      <Button type="submit" size="lg" className="w-full" disabled={busy || !role}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}

        {submitLabel}
      </Button>

      {role && (
        <>
          <div className="my-2 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            or
            <div className="h-px flex-1 bg-border" />
          </div>

          <GoogleBlock signupRole={role} showDivider={false} />
        </>
      )}
    </form>
  );
}

function RoleCard({
  selected,
  onSelect,
  title,
  desc,
  icon: Icon,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  desc: string;
  icon: typeof Store;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
        selected
          ? "border-primary bg-primary-soft"
          : "border-border bg-card hover:border-input hover:bg-surface-muted"
      }`}
    >
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
          selected ? "bg-primary text-primary-foreground" : "bg-surface-muted text-muted-foreground"
        }`}
      >
        <Icon className="h-5 w-5" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-foreground">{title}</span>

        <span className="block text-[13px] leading-snug text-muted-foreground">{desc}</span>
      </span>

      <span
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
          selected ? "border-primary" : "border-input"
        }`}
      >
        {selected && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
      </span>
    </button>
  );
}

function ConfirmEmailPanel({ email, onBack }: { email: string; onBack: () => void }) {
  const [busy, setBusy] = useState(false);

  const [cooldown, setCooldown] = useState(0);

  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }

    const timer = setInterval(() => setCooldown((current) => Math.max(0, current - 1)), 1000);

    return () => clearInterval(timer);
  }, [cooldown]);

  async function resend() {
    setBusy(true);
    setMsg(null);

    const { error } = await supabase.auth.resend({
      type: "signup",
      email,

      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    setBusy(false);

    if (error) {
      setMsg(error.message);
    } else {
      setMsg("Confirmation email sent.");

      setCooldown(30);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface-muted p-5">
      <h2 className="text-lg font-bold tracking-tight">Check your email</h2>

      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        We sent a confirmation link to{" "}
        <span className="font-medium text-foreground">{maskEmail(email)}</span>. Confirm your email
        before signing in.
      </p>

      {msg && <p className="mt-3 text-[13px] font-medium text-foreground">{msg}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={resend} disabled={busy || cooldown > 0} size="sm">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}

          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend confirmation"}
        </Button>

        <Button variant="outline" size="sm" onClick={onBack}>
          Back to sign in
        </Button>
      </div>
    </div>
  );
}

function ReactivationPanel({ role }: { role: "customer" | "shop_owner" | "admin" }) {
  const qc = useQueryClient();

  const [busy, setBusy] = useState<"reactivate" | "signout" | null>(null);

  const [error, setError] = useState<string | null>(null);

  async function reactivate() {
    setBusy("reactivate");
    setError(null);

    const { error } = await supabase.rpc("reactivate_my_account");

    if (error) {
      setBusy(null);

      setError("We couldn't reactivate your account. Please try again.");

      return;
    }

    await qc.invalidateQueries({
      queryKey: ["profile"],
    });

    setBusy(null);

    toast.success("Your account has been reactivated.");
  }

  async function signOut() {
    setBusy("signout");

    await supabase.auth.signOut();

    setBusy(null);
  }

  return (
    <div className="space-y-4">
      <Notice
        tone="warning"
        title="Account deactivated"
        description="Your account is still here, but access is currently disabled. Reactivate it to continue using PartsPH."
      />

      {role === "shop_owner" && (
        <Notice
          tone="info"
          title="Your shop will remain closed"
          description="Reactivating your account will not automatically republish your shop. You can reopen it later from Shop Profile."
        />
      )}

      {error && <Notice tone="error" title="Could not reactivate account" description={error} />}

      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={busy !== null}
        onClick={reactivate}
      >
        {busy === "reactivate" && <Loader2 className="h-4 w-4 animate-spin" />}
        Reactivate account
      </Button>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        disabled={busy !== null}
        onClick={signOut}
      >
        {busy === "signout" && <Loader2 className="h-4 w-4 animate-spin" />}
        Sign out
      </Button>
    </div>
  );
}

function GoogleBlock({
  signupRole,
  showDivider = true,
}: {
  signupRole?: SignupRole;
  showDivider?: boolean;
}) {
  return (
    <div className="mt-5">
      {showDivider && (
        <div className="my-4 flex items-center gap-3 text-[12px] font-medium uppercase tracking-wider text-muted-foreground">
          <div className="h-px flex-1 bg-border" />
          or
          <div className="h-px flex-1 bg-border" />
        </div>
      )}

      <GoogleButton signupRole={signupRole} />

      <p className="mt-2.5 text-center text-[13px] leading-relaxed text-muted-foreground">
        {signupRole
          ? `Google will create your ${
              signupRole === "shop_owner" ? "Shop Owner" : "Rider"
            } account using the account type selected above.`
          : "Existing Google accounts keep their saved account type. New Google users will choose Rider or Shop Owner."}
      </p>
    </div>
  );
}

function GoogleButton({ signupRole }: { signupRole?: SignupRole }) {
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);

    if (signupRole) {
      setGoogleSignupRoleIntent(signupRole);
    } else {
      clearGoogleSignupRoleIntent();
    }

    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,

      extraParams: {
        prompt: "select_account",
      },
    });

    setBusy(false);

    if (result.error) {
      if (signupRole) {
        clearGoogleSignupRoleIntent();
      }

      toast.error("Google sign-in failed.");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full gap-2 text-foreground"
      onClick={onClick}
      disabled={busy}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
      Continue with Google
    </Button>
  );
}

function GoogleRoleChoice() {
  const qc = useQueryClient();

  const [busyRole, setBusyRole] = useState<SignupRole | null>(null);

  async function chooseRole(role: SignupRole) {
    setBusyRole(role);

    const { error } = await supabase.rpc("finalize_google_signup_role", {
      p_role: role,
    });

    setBusyRole(null);

    if (error) {
      toast.error("Could not finish setting up your Google account.");

      return;
    }

    clearGoogleSignupRoleIntent();

    await qc.invalidateQueries({
      queryKey: ["profile"],
    });
  }

  return (
    <div className="space-y-4">
      <Notice
        tone="info"
        title="Choose how you'll use PartsPH"
        description="This is a new Google account. Choose an account type to finish setup."
      />

      <Button
        type="button"
        size="lg"
        className="h-auto w-full justify-start gap-3 px-4 py-3 text-left"
        onClick={() => chooseRole("shop_owner")}
        disabled={busyRole !== null}
      >
        {busyRole === "shop_owner" ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <Store className="h-5 w-5" />
        )}

        <span>
          <span className="block font-semibold">Shop Owner</span>

          <span className="block text-xs font-normal opacity-80">I sell motorcycle parts.</span>
        </span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-auto w-full justify-start gap-3 px-4 py-3 text-left"
        onClick={() => chooseRole("customer")}
        disabled={busyRole !== null}
      >
        {busyRole === "customer" ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <Bike className="h-5 w-5" />
        )}

        <span>
          <span className="block font-semibold">Rider</span>

          <span className="block text-xs font-normal text-muted-foreground">
            I am looking for motorcycle parts.
          </span>
        </span>
      </Button>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />

      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />

      <path
        fill="#FBBC05"
        d="M5.84 14.1A6.98 6.98 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.07H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.83z"
      />

      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.83C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}
