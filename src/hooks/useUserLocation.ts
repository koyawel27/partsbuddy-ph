import { useCallback, useEffect, useState } from "react";

export type UserLocation = { lat: number; lng: number };

const STORAGE_KEY = "partsph:last-location";

type State = {
  location: UserLocation | null;
  status: "idle" | "prompting" | "granted" | "denied" | "unavailable";
  error: string | null;
};

/**
 * The browser's own permission for this site, where the Permissions API exists. "unknown" means it
 * cannot be read (older Safari), and the hook then falls back to the result of the last request.
 */
export type LocationPermission = "granted" | "denied" | "prompt" | "unknown";

function readSaved(): State {
  if (typeof window === "undefined") return { location: null, status: "idle", error: null };
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UserLocation;
      return { location: parsed, status: "granted", error: null };
    }
  } catch {
    // Storage unavailable: ask again.
  }
  return { location: null, status: "idle", error: null };
}

function forgetSaved() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing saved to forget.
  }
}

export function useUserLocation() {
  const [state, setState] = useState<State>(readSaved);
  const [permission, setPermission] = useState<LocationPermission>("unknown");
  // Set when "Try again" is pressed while the browser still blocks location, so the screen can
  // say so instead of silently re-requesting a permission the browser will refuse.
  const [stillBlocked, setStillBlocked] = useState(false);

  // Follow the browser permission, so allowing location in site settings takes effect without a
  // reload.
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.permissions?.query) return;
    let status: PermissionStatus | null = null;
    let cancelled = false;
    const onChange = () => {
      if (!status) return;
      setPermission(status.state);
      if (status.state !== "denied") setStillBlocked(false);
      if (status.state === "granted") {
        setState((s) => (s.location ? s : { location: null, status: "idle", error: null }));
      }
    };
    navigator.permissions
      .query({ name: "geolocation" })
      .then((result) => {
        if (cancelled) return;
        status = result;
        setPermission(result.state);
        result.addEventListener("change", onChange);
      })
      .catch(() => {
        // The query is unsupported for geolocation here; keep "unknown".
      });
    return () => {
      cancelled = true;
      status?.removeEventListener("change", onChange);
    };
  }, []);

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
        try {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
        } catch {
          // The location still applies to this page.
        }
        setStillBlocked(false);
        setState({ location: loc, status: "granted", error: null });
      },
      (err) => {
        setState({
          location: null,
          status: err.code === 1 ? "denied" : "unavailable",
          error: err.message,
        });
      },
      { enableHighAccuracy: false, maximumAge: 5 * 60_000, timeout: 10_000 },
    );
  }, [state.status]);

  // Blocked means the browser will refuse without asking: the permission reads "denied", or it
  // cannot be read and the last request was refused.
  const blocked =
    !state.location &&
    (permission === "denied" || (permission === "unknown" && state.status === "denied"));

  const request = useCallback(() => {
    if (permission === "denied") {
      // Requesting again would fail instantly with no prompt; tell the person instead.
      setStillBlocked(true);
      return;
    }
    forgetSaved();
    // Where the permission cannot be read, ask again (the browser may prompt), but keep the
    // "still blocked" feedback ready in case it refuses again; a success clears it.
    setStillBlocked(blocked);
    setState({ location: null, status: "idle", error: null });
  }, [permission, blocked]);

  function clear() {
    forgetSaved();
    setState({ location: null, status: "denied", error: null });
  }

  return {
    location: state.location,
    hasLocation: !!state.location,
    status: state.status,
    error: state.error,
    permission,
    blocked,
    stillBlocked,
    request,
    clear,
  };
}
