import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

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

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;

      setSession(data.session);
      setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;

      setSession(nextSession);
      setLoading(false);

      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") {
        return;
      }

      router.invalidate();

      if (event !== "SIGNED_OUT") {
        queryClient.invalidateQueries();
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [queryClient, router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
    }),
    [session, loading],
  );

  return createElement(AuthContext.Provider, { value }, children);
}

export function useSession() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useSession must be used inside AuthProvider");
  }

  return context;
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
        if (signupRoleIntent) {
          clearGoogleSignupRoleIntent();
        }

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
