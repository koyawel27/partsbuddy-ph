import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { FormField } from "@/components/FormField";
import { loginSchema, signUpSchema } from "@/lib/validation";
import { clearLockout, formatLockRemaining, getLockRemainingMs, recordFailedLogin } from "@/lib/lockout";
import { useSession, useProfile } from "@/hooks/useAuth";

const searchSchema = z.object({ mode: z.enum(["login", "signup"]).default("login").optional() });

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

  return (
    <div className="app-container flex flex-col px-5 py-6">
      <Link to="/" className="text-sm text-muted-foreground">← Back</Link>
      <h1 className="mt-4 text-2xl font-bold">Welcome to PartsPH</h1>
      <p className="text-sm text-muted-foreground">Sign in or create a free account.</p>

      <Tabs defaultValue={mode} className="mt-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Sign in</TabsTrigger>
          <TabsTrigger value="signup">Sign up</TabsTrigger>
        </TabsList>
        <TabsContent value="login" className="mt-4"><LoginForm /></TabsContent>
        <TabsContent value="signup" className="mt-4"><SignUpForm /></TabsContent>
      </Tabs>

      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" />
        or continue with
        <div className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton />
    </div>
  );
}

function LoginForm() {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
    setError(null);
    if (getLockRemainingMs() > 0) return;
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword(values);
    setBusy(false);
    if (error) {
      const remaining = recordFailedLogin();
      if (remaining > 0) {
        setError(`Too many attempts, try again in ${formatLockRemaining(remaining)}.`);
        setLockMs(remaining);
      } else {
        setError("Invalid email or password.");
      }
      return;
    }
    clearLockout();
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
          Too many attempts. Try again in {formatLockRemaining(lockMs)}.
        </p>
      )}
      <Button type="submit" size="lg" className="h-12 w-full" disabled={busy || locked}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Sign in
      </Button>
    </form>
  );
}

function SignUpForm() {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { role: "shop_owner" as const },
  });
  const role = watch("role");

  async function onSubmit(values: z.infer<typeof signUpSchema>) {
    setError(null);
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: values.full_name, role: values.role },
      },
    });
    setBusy(false);
    if (error) {
      setError(error.message.includes("registered") ? "Email already registered." : error.message);
      return;
    }
    toast.success("Account created!");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
      <FormField label="I am a…" required error={errors.role?.message}>
        <RadioGroup value={role} onValueChange={(v) => setValue("role", v as "shop_owner" | "customer")}
          className="grid grid-cols-1 gap-2">
          <RoleTile value="shop_owner" selected={role === "shop_owner"} title="Shop Owner"
            desc="I sell motorcycle parts." />
          <RoleTile value="customer" selected={role === "customer"} title="Looking for parts"
            desc="I'm a rider searching for parts." />
        </RadioGroup>
      </FormField>
      {error && <p className="rounded-md bg-destructive/10 p-2 text-xs font-medium text-destructive">{error}</p>}
      <Button type="submit" size="lg" className="h-12 w-full" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Create account
      </Button>
    </form>
  );
}

function RoleTile({ value, selected, title, desc }: { value: string; selected: boolean; title: string; desc: string }) {
  return (
    <Label htmlFor={value}
      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${selected ? "border-primary bg-primary/5" : "border-border"}`}>
      <RadioGroupItem id={value} value={value} className="mt-0.5" />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </Label>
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
      Continue with Google (Rider)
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