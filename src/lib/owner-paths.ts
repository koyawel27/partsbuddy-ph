const TAB_BAR_ROOTS = [
  "/dashboard",
  "/inventory",
  "/shop",
  "/settings",
  "/notifications",
  "/pricing",
  "/insights",
];

/**
 * Which fixed bar the Owner shell shows at the bottom of the screen on phones and tablets, so
 * toasts can sit above it. The tab bar is on every Owner page except the part editor, which
 * replaces it with its own save bar. Onboarding has neither.
 */
export function ownerBottomBar(pathname: string): "tab" | "save" | null {
  if (pathname === "/parts/new" || pathname.startsWith("/parts/")) return "save";

  if (TAB_BAR_ROOTS.some((root) => pathname === root || pathname.startsWith(`${root}/`))) {
    return "tab";
  }

  return null;
}
