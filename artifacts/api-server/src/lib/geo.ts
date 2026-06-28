import { CUSTOMER_LAT, CUSTOMER_LNG } from "./customer";

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function distanceFromCustomer(lat: number, lng: number): number {
  return haversineKm(CUSTOMER_LAT, CUSTOMER_LNG, lat, lng);
}

export function etaFor(
  distanceKm: number,
  availability: string,
  responseTimeMinutes: number,
): number {
  const base = Math.max(5, Math.round(distanceKm * 4 + responseTimeMinutes));
  if (availability === "available") return base;
  if (availability === "busy") return base + 25;
  return base + 60;
}
