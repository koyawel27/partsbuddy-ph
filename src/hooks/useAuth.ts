import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { clearGoogleSignupRoleIntent, getGoogleSignupRoleIntent } from "@/lib/oauth-role-intent";

export type Profile = {
  id: string;
  full_name: string;
  role: "customer" | "shop_owner" | "admin";
  phone: string | null;
  avatar_url: string | null;
  province: string | null;
  city_municipality: string | null;
  barangay: string | null;
  is_active: boolean;
  low_stock_notifications: boolean;
  role_finalized: boolean;
  notification_prefs: {
    new_stock?: boolean;
    [key: string]: boolean | undefined;
  };
};

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));

    return () => sub.subscription.unsubscribe();
  }, []);

  return { session, user: session?.user ?? null, loading };
}

export function useProfile() {
  const { user } = useSession();

  return useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user!.id)
        .maybeSingle();

      if (error) throw error;

      const profile = data as Profile | null;

      if (!profile) return profile;

      const signupRoleIntent = getGoogleSignupRoleIntent();

      if (profile.role_finalized) {
        if (signupRoleIntent) clearGoogleSignupRoleIntent();
        return profile;
      }

      if (!signupRoleIntent) return profile;

      const { error: finalizeError } = await supabase.rpc("finalize_google_signup_role", {
        p_role: signupRoleIntent,
      });

      if (finalizeError) {
        console.warn("[auth] Could not finalize Google signup role", finalizeError);
        return profile;
      }

      clearGoogleSignupRoleIntent();

      const { data: refreshed, error: refreshError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user!.id)
        .maybeSingle();

      if (refreshError) throw refreshError;

      return refreshed as Profile | null;
    },
  });
}
