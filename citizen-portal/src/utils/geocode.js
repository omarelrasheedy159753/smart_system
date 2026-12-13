// Turns a map pin into a readable address using OpenStreetMap's Nominatim.
// Free, no API key. Only the pin's coordinates are sent.
// Usage policy: at most ~1 request per second, so call it only when the pin is
// dropped or dragged, never while moving.

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/reverse';
export const MAX_LOCATION_LENGTH = 255; // city_issues.location is VARCHAR(255)

export function formatCoordinates({ lat, lng }) {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

// Short "street, area, city" text from a Nominatim result
export function addressFromNominatim(data) {
  const a = data?.address || {};
  const parts = [
    [a.house_number, a.road].filter(Boolean).join(' ') || a.pedestrian || a.footway || a.square,
    a.neighbourhood || a.suburb || a.quarter,
    a.city_district,
    a.city || a.town || a.village || a.state,
  ];
  const unique = [...new Set(parts.filter(Boolean))];
  const text = unique.length ? unique.join(', ') : data?.display_name || '';
  return text.slice(0, MAX_LOCATION_LENGTH);
}

// Returns the address, or null when the lookup fails
export async function reverseGeocode({ lat, lng }, { signal } = {}) {
  const params = new URLSearchParams({
    format: 'jsonv2',
    lat: String(lat),
    lon: String(lng),
    zoom: '18',
    addressdetails: '1',
  });
  try {
    const res = await fetch(`${NOMINATIM_URL}?${params}`, {
      signal,
      headers: { 'Accept-Language': navigator.language || 'en' },
    });
    if (!res.ok) return null;
    const text = addressFromNominatim(await res.json());
    return text || null;
  } catch {
    return null;
  }
}
