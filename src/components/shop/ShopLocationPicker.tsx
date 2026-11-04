import { useCallback, useEffect, useRef, useState } from "react";
import { APIProvider, Map, Marker, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { Crosshair, Loader2, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/Notice";
import { PartroveMark } from "@/components/brand/Partrove";
import { googleMapsApiKey, googleMapsMapId } from "@/lib/google-maps";

export type Coords = { lat: number; lng: number };

/**
 * Where the picker opens before the owner has searched an address or used their location. It is
 * only a starting view (the current demo region, Metro Manila); address search is not limited to
 * any country, and "Use my current location" recentres the map anywhere.
 */
const DEFAULT_START: Coords = { lat: 14.5995, lng: 120.9842 };

export function isValidCoords(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function ShopLocationPicker({
  initial,
  addressHint,
  onConfirm,
  onCancel,
}: {
  initial?: Coords | null;
  addressHint?: string;
  onConfirm: (result: { lat: number; lng: number; formattedAddress?: string }) => void;
  onCancel?: () => void;
}) {
  if (!googleMapsApiKey) {
    return (
      <Notice
        tone="warning"
        title="Map unavailable"
        description="Map is unavailable right now, so location can't be confirmed. Try again later."
      />
    );
  }
  return (
    <APIProvider apiKey={googleMapsApiKey}>
      <PickerInner
        initial={initial}
        addressHint={addressHint}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    </APIProvider>
  );
}

function PickerInner({
  initial,
  addressHint,
  onConfirm,
  onCancel,
}: {
  initial?: Coords | null;
  addressHint?: string;
  onConfirm: (result: { lat: number; lng: number; formattedAddress?: string }) => void;
  onCancel?: () => void;
}) {
  const [pin, setPin] = useState<Coords | null>(initial ?? null);
  const [formatted, setFormatted] = useState<string | undefined>(undefined);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const center = pin ?? DEFAULT_START;

  const useMyLocation = useCallback(() => {
    setGeoError(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoError("Your browser does not support location access.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        if (!isValidCoords(next.lat, next.lng)) {
          setGeoError("Received an invalid location. Place the pin manually.");
          return;
        }
        setPin(next);
        setFormatted(undefined);
      },
      (err) => {
        setLocating(false);
        setGeoError(
          err.code === 1
            ? "Location permission denied. Place the pin manually instead."
            : "Could not get your location. Place the pin manually instead.",
        );
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
    );
  }, []);

  return (
    <div className="space-y-3">
      <AddressSearch
        initialQuery={addressHint ?? ""}
        onPick={(c, addr) => {
          setPin(c);
          setFormatted(addr);
        }}
      />

      <Button
        type="button"
        variant="secondary"
        className="w-full gap-2"
        onClick={useMyLocation}
        disabled={locating}
      >
        {locating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Crosshair className="h-4 w-4" />
        )}
        Use my current location
      </Button>
      {geoError && <Notice tone="error" title="Location unavailable" description={geoError} />}

      <div className="relative h-64 w-full overflow-hidden rounded-card">
        <span className="pointer-events-none absolute left-2 top-2 z-10 rounded-full bg-card px-2.5 py-1 text-[12px] font-semibold text-foreground shadow-rest">
          Tap or drag the pin
        </span>
        <Map
          defaultCenter={center}
          defaultZoom={pin ? 16 : 12}
          mapId={googleMapsMapId}
          gestureHandling="greedy"
          disableDefaultUI={false}
          className="h-full w-full"
          onClick={(e) => {
            const ll = e.detail.latLng;
            if (!ll) return;
            setPin({ lat: ll.lat, lng: ll.lng });
            setFormatted(undefined);
          }}
        >
          <Recenter target={pin} />
          {pin && (
            <Marker
              position={pin}
              draggable
              title="Shop location"
              onDragEnd={(e) => {
                const ll = e.latLng;
                if (!ll) return;
                setPin({ lat: ll.lat(), lng: ll.lng() });
                setFormatted(undefined);
              }}
            />
          )}
        </Map>
      </div>

      <p className="text-[13px] leading-relaxed text-muted-foreground">
        Tap the map to place your shop pin, or drag it to fine-tune the exact spot.
      </p>

      {pin && (
        <div className="rounded-card bg-success-soft p-3">
          <p className="flex items-center gap-2 text-[14px] font-semibold text-foreground">
            <MapPin className="h-4 w-4 shrink-0 text-success" aria-hidden /> Location selected
          </p>
          {formatted && (
            <p className="mt-1 break-words text-[13px] leading-relaxed text-muted-foreground">
              {formatted}
            </p>
          )}
          <p className="mt-1 text-[12px] text-muted-foreground">
            {pin.lat.toFixed(5)}, {pin.lng.toFixed(5)}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2 min-[360px]:flex-row">
        {onCancel && (
          <Button type="button" variant="subtle" className="flex-1" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button
          type="button"
          className="flex-1"
          disabled={!pin || !isValidCoords(pin.lat, pin.lng)}
          onClick={() =>
            pin && onConfirm({ lat: pin.lat, lng: pin.lng, formattedAddress: formatted })
          }
        >
          Confirm this location
        </Button>
      </div>
    </div>
  );
}

function Recenter({ target }: { target: Coords | null }) {
  const map = useMap();
  const last = useRef<string>("");
  useEffect(() => {
    if (!map || !target) return;
    const key = `${target.lat},${target.lng}`;
    if (key === last.current) return;
    last.current = key;
    map.panTo(target);
  }, [map, target]);
  return null;
}

export function ShopLocationPreview({ coords, className }: { coords: Coords; className?: string }) {
  if (!googleMapsApiKey) return null;
  return (
    <div className={`relative ${className ?? "h-40 w-full overflow-hidden rounded-card"}`}>
      <APIProvider apiKey={googleMapsApiKey}>
        <Map
          defaultCenter={coords}
          defaultZoom={16}
          mapId={googleMapsMapId}
          gestureHandling="none"
          disableDefaultUI
          className="h-full w-full"
        />
      </APIProvider>
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 z-10 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-brand-black shadow-md"
      >
        <PartroveMark small decorative tone="white" className="h-4 w-4" />
      </div>
    </div>
  );
}

type Suggestion = { id: string; label: string; place: google.maps.places.Place };

function AddressSearch({
  initialQuery,
  onPick,
}: {
  initialQuery: string;
  onPick: (c: Coords, formattedAddress?: string) => void;
}) {
  const placesLib = useMapsLibrary("places");
  const [q, setQ] = useState(initialQuery);
  const [items, setItems] = useState<Suggestion[]>([]);
  const [busy, setBusy] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!placesLib) return;
    if (!("AutocompleteSuggestion" in placesLib)) setUnsupported(true);
  }, [placesLib]);

  useEffect(() => {
    if (!placesLib || unsupported) return;
    if (timer.current) clearTimeout(timer.current);
    const text = q.trim();
    if (text.length < 3) {
      setItems([]);
      return;
    }
    timer.current = setTimeout(async () => {
      setBusy(true);
      try {
        const { AutocompleteSuggestion, AutocompleteSessionToken } = placesLib;
        const token = new AutocompleteSessionToken();
        const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: text,
          sessionToken: token,
        });
        setItems(
          suggestions
            .map((s) => s.placePrediction)
            .filter((p): p is google.maps.places.PlacePrediction => !!p)
            .slice(0, 5)
            .map((p) => ({ id: p.placeId, label: p.text.toString(), place: p.toPlace() })),
        );
      } catch {
        setUnsupported(true);
        setItems([]);
      } finally {
        setBusy(false);
      }
    }, 350);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [q, placesLib, unsupported]);

  async function choose(s: Suggestion) {
    setBusy(true);
    try {
      await s.place.fetchFields({ fields: ["location", "formattedAddress"] });
      const loc = s.place.location;
      if (loc && isValidCoords(loc.lat(), loc.lng())) {
        onPick({ lat: loc.lat(), lng: loc.lng() }, s.place.formattedAddress ?? s.label);
        setQ(s.place.formattedAddress ?? s.label);
        setItems([]);
      } else {
        setUnsupported(true);
      }
    } catch {
      setUnsupported(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <label
        htmlFor="shop-address-search"
        className="block text-[13px] font-semibold text-foreground"
      >
        Search for your shop address
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="shop-address-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search your shop address"
          className="pl-9"
          disabled={unsupported}
        />
        {busy && (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>
      {unsupported ? (
        <Notice
          tone="info"
          title="Search suggestions unavailable"
          description="Place the pin manually on the map or use your current location instead."
        />
      ) : (
        items.length > 0 && (
          <ul className="divide-y divide-border overflow-hidden rounded-touch bg-card shadow-sheet">
            {items.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => choose(s)}
                  className="flex w-full min-h-11 items-center break-words px-3 py-3 text-left text-[14px] leading-relaxed transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-secondary"
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}
