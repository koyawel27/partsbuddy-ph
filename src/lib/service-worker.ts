/** Production only; never interfere with Vite HMR or force-reload an open editor. */
export function registerServiceWorker(): () => void {
  if (!import.meta.env.PROD || typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return () => {};
  }

  const register = () => {
    void navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch(() => console.warn("[Partrove] Offline support is unavailable."));
  };

  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });

  return () => window.removeEventListener("load", register);
}
