// A missing or blank owner-controlled key leaves the map's existing fallback visible.
export const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();

// Keep the existing map ID unless an environment deliberately selects another.
export const googleMapsMapId = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID?.trim() || "partsph_map";
