export type SignupRole = "customer" | "shop_owner";

const GOOGLE_SIGNUP_ROLE_KEY = "partsph:google-signup-role";
const GOOGLE_SIGNUP_ROLE_TTL_MS = 15 * 60 * 1000;

type StoredIntent = {
  role: SignupRole;
  createdAt: number;
};

function isSignupRole(value: unknown): value is SignupRole {
  return value === "customer" || value === "shop_owner";
}

export function setGoogleSignupRoleIntent(role: SignupRole) {
  if (typeof window === "undefined") return;
  const value: StoredIntent = { role, createdAt: Date.now() };
  window.sessionStorage.setItem(GOOGLE_SIGNUP_ROLE_KEY, JSON.stringify(value));
}

export function clearGoogleSignupRoleIntent() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(GOOGLE_SIGNUP_ROLE_KEY);
}

export function getGoogleSignupRoleIntent(): SignupRole | null {
  if (typeof window === "undefined") return null;

  const raw = window.sessionStorage.getItem(GOOGLE_SIGNUP_ROLE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<StoredIntent>;
    if (
      !isSignupRole(parsed.role) ||
      typeof parsed.createdAt !== "number" ||
      Date.now() - parsed.createdAt > GOOGLE_SIGNUP_ROLE_TTL_MS
    ) {
      clearGoogleSignupRoleIntent();
      return null;
    }
    return parsed.role;
  } catch {
    clearGoogleSignupRoleIntent();
    return null;
  }
}
