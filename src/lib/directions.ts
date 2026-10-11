export function directionsUrl(shop: {
  address: string;
  latitude: number | null;
  longitude: number | null;
}) {
  return shop.latitude != null && shop.longitude != null
    ? `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`;
}
