import { useEffect, useState } from "react";

export type UserLocation = { lat: number; lng: number };

const STORAGE_KEY = "partsph:last-location";
const MANILA: UserLocation = { lat: 14.5995, lng: 120.9842 };

type State = {
  location: UserLocation | null;
  status: "idle" | "prompting" | "granted" | "denied" | "unavailable";
  error: string | null;
};

export function useUserLocation() {
  const [state, setState] = useState<State>(() => {
    if (typeof window === "undefined") return { location: null, status: "idle", error: null };
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserLocation;
        return { location: parsed, status: "granted", error: null };
      }
    } catch {}
    return { location: null, status: "idle", error: null };
  });

  useEffect(() => {
    if (state.status !== "idle") return;
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setState({ location: null, status: "unavailable", error: "Geolocation not supported" });
      return;
    }
    setState((s) => ({ ...s, status: "prompting" }));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(loc)); } catch {}
        setState({ location: loc, status: "granted", error: null });
      },
      (err) => {
        setState({ location: null, status: err.code === 1 ? "denied" : "unavailable", error: err.message });
      },
      { enableHighAccuracy: false, maximumAge: 5 * 60_000, timeout: 10_000 },
    );
  }, [state.status]);

  function request() {
    try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
    setState({ location: null, status: "idle", error: null });
  }

  function clear() {
    try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
    setState({ location: null, status: "denied", error: null });
  }

  return {
    location: state.location,
    fallback: state.location ?? MANILA,
    hasLocation: !!state.location,
    status: state.status,
    error: state.error,
    request,
    clear,
  };
}
