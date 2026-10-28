import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function OfflineBanner() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const set = () => setOnline(navigator.onLine);
    set();
    window.addEventListener("online", set);
    window.addEventListener("offline", set);
    return () => {
      window.removeEventListener("online", set);
      window.removeEventListener("offline", set);
    };
  }, []);
  if (online) return null;
  return (
    <div
      role="status"
      className="pt-safe fixed inset-x-0 top-0 z-[100] flex items-center justify-center gap-2 bg-warning-soft px-4 py-2 text-[13px] font-medium text-foreground shadow-bar"
    >
      <WifiOff aria-hidden className="h-4 w-4 shrink-0 text-warning" />
      You're offline. Displayed parts, stock and shop details may be outdated. Reconnect to verify
      availability.
    </div>
  );
}
