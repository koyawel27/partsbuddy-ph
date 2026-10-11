import { lazy, Suspense, type ComponentProps } from "react";

import { Skeleton } from "@/components/ui/skeleton";

// The map (Google Maps loader, clusterer) is only fetched when a map is actually mounted, so list
// views never download it and never trigger a billable Maps load.
const MapView = lazy(() => import("./MapView").then((module) => ({ default: module.MapView })));

/** `MapView`, loaded on demand. Props are identical. */
export function LazyMapView(props: ComponentProps<typeof MapView>) {
  return (
    <Suspense fallback={<Skeleton aria-hidden className="h-full w-full rounded-none" />}>
      <MapView {...props} />
    </Suspense>
  );
}
