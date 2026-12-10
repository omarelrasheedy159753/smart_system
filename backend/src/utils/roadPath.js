// utils/roadPath.js — road path between a route's stops (OSRM, called once on save)
import { pathLength } from './routeGeometry.js';

const OSRM_URL = (process.env.OSRM_URL || 'https://router.project-osrm.org').replace(/\/+$/, '');
const TIMEOUT_MS = 10000;

// Ramer–Douglas–Peucker: drop only points within tolM meters of a straight
// line, so every corner of the road is kept
export function simplifyPath(points, tolM = 1.5) {
  if (points.length < 3) return points;
  const lat0 = (points[0].lat * Math.PI) / 180;
  const xy = points.map((p) => [p.lng * 111320 * Math.cos(lat0), p.lat * 110540]);
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = xy[a];
    const [bx, by] = xy[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1e-9;
    let maxD = -1;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * (xy[i][0] - ax) - dx * (xy[i][1] - ay)) / len;
      if (d > maxD) { maxD = d; idx = i; }
    }
    if (maxD > tolM) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/**
 * Road path through the stops, in order.
 * Returns { points: [{lat,lng}], distanceMeters, roadFollowing, warning? }.
 * Falls back to straight lines when the routing service cannot be reached.
 */
export async function buildRoadPath(stops, { fetchImpl = globalThis.fetch } = {}) {
  const coords = stops.map((s) => `${s.lng},${s.lat}`).join(';');
  try {
    const res = await fetchImpl(
      `${OSRM_URL}/route/v1/driving/${coords}?overview=full&geometries=geojson`,
      { signal: AbortSignal.timeout(TIMEOUT_MS) }
    );
    const data = await res.json();
    if (res.ok && data.code === 'Ok' && data.routes?.[0]?.geometry?.coordinates?.length >= 2) {
      const raw = data.routes[0].geometry.coordinates.map(([lng, lat]) => ({ lat, lng }));
      return {
        points: simplifyPath(raw),
        distanceMeters: data.routes[0].distance,
        roadFollowing: true,
      };
    }
  } catch {
    // fall through to straight lines
  }

  const points = stops.map(({ lat, lng }) => ({ lat, lng }));
  return {
    points,
    distanceMeters: pathLength(points),
    roadFollowing: false,
    warning: 'The road map service could not be reached, so the route is drawn as straight lines between stops. Save again later to follow the roads.',
  };
}
