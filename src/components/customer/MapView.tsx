import { useEffect, useMemo, useRef, useState } from "react";
import { APIProvider, Map, AdvancedMarker, useMap, InfoWindow } from "@vis.gl/react-google-maps";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import type { Marker } from "@googlemaps/markerclusterer";
import { MeronMark } from "@/components/brand/Meron";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { DistanceBadge } from "./DistanceBadge";

export type MapPin = {
  shopId: string;
  name: string;
  lat: number;
  lng: number;
  distanceKm: number | null;
  partCount: number;
};

const API_KEY = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY as
  | string
  | undefined;

export function MapView({
  pins,
  userLocation,
  center,
  highlightedShopId,
}: {
  pins: MapPin[];
  userLocation?: { lat: number; lng: number } | null;
  center?: { lat: number; lng: number };
  /** Raises one shop's pin, for the desktop list↔map highlight. Purely visual. */
  highlightedShopId?: string | null;
}) {
  const [active, setActive] = useState<MapPin | null>(null);
  const mapCenter =
    center ??
    userLocation ??
    (pins[0] ? { lat: pins[0].lat, lng: pins[0].lng } : { lat: 14.5995, lng: 120.9842 });
  const isEmpty = pins.length === 0;
  const isLocalPreview =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

  if (isLocalPreview) {
    return (
      <div className="grid h-full w-full place-items-center bg-muted px-6 text-center">
        <div className="max-w-sm">
          <p className="text-sm font-bold text-foreground">
            Map preview is unavailable on localhost
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Meron uses the hosted Google Maps configuration in Lovable. Use List view for local
            testing, then verify the live map in the hosted preview.
          </p>
        </div>
      </div>
    );
  }

  if (!API_KEY) {
    return (
      <div className="grid h-full w-full place-items-center bg-muted p-6 text-center text-sm text-muted-foreground">
        Map is unavailable. Connect Google Maps to enable it.
      </div>
    );
  }

  return (
    <APIProvider apiKey={API_KEY}>
      <div className="relative h-full w-full">
        <Map
          defaultCenter={mapCenter}
          defaultZoom={13}
          mapId="partsph_map"
          gestureHandling="greedy"
          disableDefaultUI={false}
          className="h-full w-full"
        >
          {userLocation && (
            <AdvancedMarker position={userLocation}>
              <div
                className="h-4 w-4 rounded-full border-2 border-white bg-primary shadow-raised"
                aria-label="You are here"
              />
            </AdvancedMarker>
          )}
          <ClusteredPins pins={pins} onSelect={setActive} highlightedShopId={highlightedShopId} />
          {active && (
            <InfoWindow
              position={{ lat: active.lat, lng: active.lng }}
              onCloseClick={() => setActive(null)}
            >
              <div className="min-w-[180px] p-1">
                <p className="text-sm font-semibold">{active.name}</p>
                <div className="mt-1 flex items-center gap-2">
                  <DistanceBadge km={active.distanceKm} />
                  <span className="text-[11px] text-muted-foreground">
                    {active.partCount} part{active.partCount === 1 ? "" : "s"}
                  </span>
                </div>
                <Button asChild size="sm" className="mt-2 h-8 w-full">
                  <Link to="/customer/shops/$shopId" params={{ shopId: active.shopId }}>
                    View shop
                  </Link>
                </Button>
              </div>
            </InfoWindow>
          )}
        </Map>
        {isEmpty && (
          <div className="pointer-events-none absolute inset-x-4 top-4 z-10 rounded-card bg-card p-3 text-center shadow-sheet">
            <p className="text-sm font-semibold">No shop locations to show</p>
            <p className="mt-1 text-xs text-muted-foreground">
              No shops in these results have confirmed map coordinates yet. They may still appear in
              search results.
            </p>
          </div>
        )}
      </div>
    </APIProvider>
  );
}

/**
 * Petrol cluster markers in place of the library's default blue/red ones. The number is how many
 * shop pins the cluster holds, never a stock count (E2).
 */
const clusterRenderer = {
  render: ({
    count,
    position,
  }: {
    count: number;
    position: google.maps.LatLng | google.maps.LatLngLiteral;
  }) => {
    const content = document.createElement("div");
    content.textContent = String(count);
    content.className =
      "grid h-10 w-10 place-items-center rounded-full border-2 border-white bg-primary text-[14px] font-bold tabular-nums text-primary-foreground shadow-raised";
    return new google.maps.marker.AdvancedMarkerElement({
      position,
      content,
      zIndex: Number(google.maps.Marker.MAX_ZINDEX) + count,
    });
  },
};

function ClusteredPins({
  pins,
  onSelect,
  highlightedShopId,
}: {
  pins: MapPin[];
  onSelect: (p: MapPin) => void;
  highlightedShopId?: string | null;
}) {
  const map = useMap();
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const markers = useRef<Record<string, Marker>>({});

  useEffect(() => {
    if (!map) return;
    if (!clustererRef.current) {
      clustererRef.current = new MarkerClusterer({ map, markers: [], renderer: clusterRenderer });
    }
  }, [map]);

  useEffect(() => {
    const clusterer = clustererRef.current;
    if (!clusterer) return;
    clusterer.clearMarkers();
    markers.current = {};
    return () => {
      clusterer.clearMarkers();
    };
  }, [pins]);

  return (
    <>
      {pins.map((p) => (
        <PinMarker
          key={p.shopId}
          pin={p}
          highlighted={p.shopId === highlightedShopId}
          onSelect={onSelect}
          onReady={(m) => {
            markers.current[p.shopId] = m;
            clustererRef.current?.addMarker(m);
          }}
        />
      ))}
    </>
  );
}

function PinMarker({
  pin,
  highlighted,
  onSelect,
  onReady,
}: {
  pin: MapPin;
  highlighted: boolean;
  onSelect: (p: MapPin) => void;
  onReady: (m: Marker) => void;
}) {
  const readyRef = useRef(false);
  return (
    <AdvancedMarker
      position={{ lat: pin.lat, lng: pin.lng }}
      zIndex={highlighted ? 1000 : undefined}
      onClick={() => onSelect(pin)}
      ref={(marker) => {
        if (marker && !readyRef.current) {
          readyRef.current = true;
          onReady(marker as unknown as Marker);
        }
      }}
    >
      <div
        className={
          highlighted
            ? "grid h-9 w-9 -translate-y-1 scale-110 place-items-center rounded-full border-2 border-white bg-brand-coral shadow-raised ring-4 ring-brand-coral/35"
            : "grid h-8 w-8 -translate-y-1 place-items-center rounded-full border-2 border-white bg-primary text-primary-foreground shadow-rest motion-safe:transition-transform"
        }
      >
        <MeronMark decorative tone={highlighted ? "petrol" : "white"} className="h-4 w-4" />
      </div>
    </AdvancedMarker>
  );
}

// Keep import used
export { useMemo };
