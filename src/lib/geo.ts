// Delivery distance: straight-line (haversine) from the shop, shown as approximate.
// Address lookup uses OpenStreetMap Nominatim, only when the customer presses the button
// (Nominatim's usage policy forbids autocomplete), and results are cached.
import business from "@data/business.json";
import config from "@data/pricing.config.json";

export const SHOP = { lat: business.geo.lat, lng: business.geo.lng };
export const FREE_KM = config.delivery.free_radius_km;

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, toR = (x: number) => (x * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

type Pt = { lat: number; lng: number; label: string };
const cache = new Map<string, Pt | null>();

async function nominatim(params: Record<string, string>): Promise<Pt | null> {
  const key = JSON.stringify(params);
  if (cache.has(key)) return cache.get(key)!;
  const url = `https://nominatim.openstreetmap.org/search?${new URLSearchParams({ format: "json", limit: "1", countrycodes: "in", ...params })}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("lookup failed");
  const j = (await res.json()) as { lat: string; lon: string; display_name: string }[];
  const r = j[0] ? { lat: +j[0].lat, lng: +j[0].lon, label: j[0].display_name } : null;
  cache.set(key, r);
  return r;
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Find an address. We search the locality part of the address (house numbers like "C-12" confuse the
 * geocoder) with the pincode, then without it. The pincode alone is a last resort: OpenStreetMap's
 * pincode points are unreliable in Delhi (110024 sits 8 km away at Sainik Farm), so it's flagged rough.
 */
export async function geocode(address: string, pincode: string): Promise<(Pt & { rough: boolean }) | null> {
  // Drop house numbers, city words and pincodes: they make Nominatim miss ("Defence Colony, New Delhi, 110024" finds nothing).
  const locality = address
    .split(/[,\n]/)
    .map((x) => x.trim())
    .filter((x) => x && !/^[A-Za-z]{0,2}-?\d+[A-Za-z]?(\/\d+)?$/.test(x) && !/^(house|flat|h\.?\s?no)/i.test(x) && !/^(new\s+)?delhi$|^india$|^ncr$|^\d{6}$/i.test(x));
  const pin = /^\d{6}$/.test(pincode) ? pincode : "";
  const tries = [locality, locality.slice(-2), locality.slice(-1)].map((t) => [...t, "Delhi"].join(", "));
  let first = true;
  for (const q of [...new Set(tries)]) {
    if (!locality.length) break;
    if (!first) await wait(1100); // Nominatim allows one request per second
    first = false;
    const r = await nominatim({ q });
    if (r) return { ...r, rough: false };
  }
  if (pin) {
    await wait(1100);
    const r = await nominatim({ postalcode: pin, country: "India" });
    if (r) return { ...r, rough: true };
  }
  return null;
}

export function deliveryVerdict(km: number) {
  return km <= FREE_KM
    ? { free: true, text: `About ${km.toFixed(1)} km away: free delivery.` }
    : { free: false, text: `About ${km.toFixed(1)} km away: outside our free ${FREE_KM} km zone. We'll send it by Porter / Uber at actual cost and confirm the fee on WhatsApp first.` };
}
