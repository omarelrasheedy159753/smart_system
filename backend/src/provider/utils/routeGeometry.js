// utils/routeGeometry.js — distances along a route path and where stops sit on it
const EARTH_RADIUS_M = 6371000;
const toRad = (deg) => (deg * Math.PI) / 180;

export function distanceMeters(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function pathLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += distanceMeters(points[i - 1], points[i]);
  return total;
}

function projectOnSegment(p, a, b) {
  const kx = Math.cos(toRad((a.lat + b.lat) / 2));
  const dx = (b.lng - a.lng) * kx;
  const dy = b.lat - a.lat;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : (((p.lng - a.lng) * kx) * dx + (p.lat - a.lat) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const q = { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
  return { t, distance: distanceMeters(p, q) };
}

// Distance (m) from the path start to each stop, in stop order, never going back
export function stopDistances(points, stops) {
  if (points.length < 2) return stops.map(() => 0);
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) {
    cumulative.push(cumulative[i - 1] + distanceMeters(points[i - 1], points[i]));
  }
  let fromSegment = 0;
  let prev = 0;
  return stops.map((stop) => {
    let best = { distance: Infinity, along: prev, segment: fromSegment };
    for (let s = fromSegment; s < points.length - 1; s++) {
      const { t, distance } = projectOnSegment(stop, points[s], points[s + 1]);
      if (distance < best.distance) {
        best = { distance, along: cumulative[s] + t * (cumulative[s + 1] - cumulative[s]), segment: s };
      }
    }
    fromSegment = best.segment;
    prev = Math.max(prev, best.along);
    return prev;
  });
}
