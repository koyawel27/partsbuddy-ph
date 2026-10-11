import { useCallback, useSyncExternalStore } from "react";

/**
 * Subscribes to a CSS media query. The first client render already reflects the real
 * viewport, so a page can mount one responsive tree instead of two hidden ones.
 * Authenticated Rider routes are client-rendered (`ssr: false`), so there is no server
 * markup to mismatch; the server snapshot only exists to keep the hook safe elsewhere.
 */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** The desktop Rider layout starts at Tailwind's `lg` breakpoint. */
export function useIsDesktop() {
  return useMediaQuery("(min-width: 64rem)");
}
