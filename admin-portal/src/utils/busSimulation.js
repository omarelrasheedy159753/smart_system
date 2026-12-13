// Bus simulation for LiveTracking.
//
// Each route gets one simulated bus that drives along the route's path points,
// stops at every stop, then drives back the other way. The bus position is
// worked out from the clock, so every user sees the same bus in the same place
// and refreshing the page does not restart it.

const EARTH_RADIUS_M = 6371000;
export const DEFAULT_SPEED_KMH = 30;
export const DEFAULT_DWELL_SECONDS = 20;

// One color per route (by position in the route list), shared by all pages
export const ROUTE_COLORS = ['#2563EB', '#DC2626', '#059669', '#D97706', '#7C3AED', '#DB2777', '#0891B2'];
export const routeColor = (index) => ROUTE_COLORS[index % ROUTE_COLORS.length];

const toRad = (deg) => (deg * Math.PI) / 180;
const byOrder = (a, b) => a.order - b.order;
const isCoord = (p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lng);
const otherDirection = (dir) => (dir === 'forward' ? 'backward' : 'forward');

// Straight-line distance between two { lat, lng } in meters
export function distanceMeters(a, b) {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Closest spot to p on segment a→b: t in [0, 1] and the distance to it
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

// Turn an API route ({ route_id, route_name, points, stops }) into a track the
// bus can drive on. Returns null when the route has no usable path.
export function buildTrack(route, {
  speedKmh = DEFAULT_SPEED_KMH,
  dwellSeconds = DEFAULT_DWELL_SECONDS,
} = {}) {
  const points = (route.points || []).filter(isCoord).sort(byOrder);
  const rawStops = (route.stops || []).filter(isCoord).sort(byOrder);

  // Use the road path when there is one, otherwise go stop to stop
  const path = points.length >= 2 ? points : rawStops;
  if (path.length < 2) return null;

  const cumulative = [0];
  for (let i = 1; i < path.length; i++) {
    cumulative.push(cumulative[i - 1] + distanceMeters(path[i - 1], path[i]));
  }
  const length = cumulative.at(-1);
  if (length < 1) return null;

  const stopSource = rawStops.length >= 2
    ? rawStops
    : [
      { name: 'Start', lat: path[0].lat, lng: path[0].lng },
      { name: 'End', lat: path.at(-1).lat, lng: path.at(-1).lng },
    ];

  // Place each stop on the path (distance from the start, in meters)
  let fromSegment = 0;
  let prevAlong = 0;
  const stops = stopSource.map((stop, index) => {
    let best = { distance: Infinity, along: prevAlong, segment: fromSegment };
    for (let s = fromSegment; s < path.length - 1; s++) {
      const { t, distance } = projectOnSegment(stop, path[s], path[s + 1]);
      if (distance < best.distance) {
        best = { distance, along: cumulative[s] + t * (cumulative[s + 1] - cumulative[s]), segment: s };
      }
    }
    fromSegment = best.segment;
    prevAlong = Math.max(prevAlong, best.along);
    return {
      index,
      stopId: stop.stop_id ?? null,
      name: stop.name,
      lat: stop.lat,
      lng: stop.lng,
      twin_lat: stop.twin_lat,
      twin_lng: stop.twin_lng,
      along: prevAlong,
    };
  });

  // Timetable for one full cycle: forward trip, then the trip back
  const speed = (speedKmh * 1000) / 3600; // m/s
  const phases = [];
  let clock = 0;
  const push = (phase) => {
    phases.push({ ...phase, start: clock });
    clock += phase.duration;
  };

  for (const direction of ['forward', 'backward']) {
    const sequence = direction === 'forward' ? stops : [...stops].reverse();
    sequence.forEach((stop, k) => {
      push({
        type: 'dwell',
        direction,
        stop,
        along: stop.along,
        duration: dwellSeconds,
        terminal: k === sequence.length - 1,
      });
      const next = sequence[k + 1];
      if (next) {
        push({
          type: 'move',
          direction,
          fromAlong: stop.along,
          toAlong: next.along,
          toStop: next,
          duration: Math.max(1, Math.abs(next.along - stop.along) / speed),
        });
      }
    });
  }

  const cycleSeconds = clock;
  // Spread the buses out so they are not all at the first stop together
  const offsetSeconds = ((Number(route.route_id) || 0) * 0.37 % 1) * cycleSeconds;

  return {
    routeId: route.route_id,
    routeName: route.route_name,
    path,
    cumulative,
    length,
    stops,
    phases,
    cycleSeconds,
    offsetSeconds,
    speedKmh,
    dwellSeconds,
  };
}

// The { lat, lng } that is `along` meters from the start of the path
export function pointAt(track, along) {
  const { path, cumulative, length } = track;
  const d = Math.max(0, Math.min(length, along));
  let lo = 0;
  let hi = cumulative.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cumulative[mid] <= d) lo = mid;
    else hi = mid;
  }
  const segmentLength = cumulative[hi] - cumulative[lo];
  const t = segmentLength > 0 ? (d - cumulative[lo]) / segmentLength : 0;
  return {
    lat: path[lo].lat + (path[hi].lat - path[lo].lat) * t,
    lng: path[lo].lng + (path[hi].lng - path[lo].lng) * t,
  };
}

// Where the bus is at `nowMs`, its next stop and the ETA for each upcoming stop
export function getBusState(track, nowMs = Date.now()) {
  const { phases, cycleSeconds } = track;
  const t = (((nowMs / 1000 + track.offsetSeconds) % cycleSeconds) + cycleSeconds) % cycleSeconds;

  let idx = phases.findIndex((p) => t < p.start + p.duration);
  if (idx === -1) idx = phases.length - 1;
  const phase = phases[idx];
  const elapsed = t - phase.start;

  const along = phase.type === 'dwell'
    ? phase.along
    : phase.fromAlong + (phase.toAlong - phase.fromAlong) * Math.min(1, elapsed / phase.duration);

  const atStop = phase.type === 'dwell' ? phase.stop : null;

  // At the last stop of a trip the bus is about to start the trip back
  const direction = phase.type === 'dwell' && phase.terminal
    ? otherDirection(phase.direction)
    : phase.direction;

  let departsInSeconds = null;
  const upcoming = [];
  let eta = phase.duration - elapsed;
  if (atStop) departsInSeconds = eta;

  for (let step = 1; step < phases.length; step++) {
    const next = phases[(idx + step) % phases.length];
    if (next.direction !== direction) break;
    if (next.type === 'dwell') {
      if (atStop && next.stop.index === atStop.index) {
        // Same stop again (layover at the end of the line)
        departsInSeconds += next.duration;
      } else {
        upcoming.push({ stop: next.stop, etaSeconds: eta });
      }
    }
    eta += next.duration;
  }

  const sequence = direction === 'forward' ? track.stops : [...track.stops].reverse();

  return {
    ...pointAt(track, along),
    along,
    direction,
    status: atStop ? 'at_stop' : 'moving',
    atStop,
    departsInSeconds,
    nextStop: upcoming[0]?.stop ?? null,
    nextStopEtaSeconds: upcoming[0]?.etaSeconds ?? null,
    upcoming,
    from: sequence[0],
    to: sequence.at(-1),
  };
}

// Timetable of one trip (first stop → last stop): seconds from the start to
// reach each stop, plus the whole trip time. Same speed and stop times as the bus.
export function getStopSchedule(track) {
  const arrivals = track.phases
    .filter((p) => p.type === 'dwell' && p.direction === 'forward')
    .map((p) => ({ stop: p.stop, secondsFromStart: p.start }));
  return {
    stops: arrivals,
    tripSeconds: arrivals.at(-1)?.secondsFromStart ?? 0,
  };
}

// Seconds until the bus next arrives at a stop (either direction).
// Returns 0 when the bus is standing at that stop right now.
export function getNextArrival(track, stopIndex, nowMs = Date.now()) {
  const { phases, cycleSeconds } = track;
  const t = (((nowMs / 1000 + track.offsetSeconds) % cycleSeconds) + cycleSeconds) % cycleSeconds;
  let best = null;
  for (const p of phases) {
    if (p.type !== 'dwell' || p.stop.index !== stopIndex) continue;
    if (t >= p.start && t < p.start + p.duration) return 0;
    const wait = (p.start - t + cycleSeconds) % cycleSeconds;
    if (best == null || wait < best) best = wait;
  }
  return best;
}

// ---------- Real trips (rounds) planned by providers ----------
//
// A trip drives the route one way (forward = first stop -> last stop,
// backward = the other way), with a short stop at each middle stop. Its
// timeline is stretched to fit exactly between the trip's start and end time,
// so delays set by the provider move the bus too.

const timelineCache = new WeakMap();

function tripTimeline(track, direction) {
  let byDirection = timelineCache.get(track);
  if (!byDirection) {
    byDirection = {};
    timelineCache.set(track, byDirection);
  }
  if (byDirection[direction]) return byDirection[direction];

  const speed = (track.speedKmh * 1000) / 3600;
  const dwell = track.dwellSeconds ?? DEFAULT_DWELL_SECONDS;
  const sequence = direction === 'backward' ? [...track.stops].reverse() : track.stops;
  const phases = [];
  const arrivals = []; // seconds from trip start to reach each stop in `sequence`
  let clock = 0;

  sequence.forEach((stop, k) => {
    arrivals.push(clock);
    if (k > 0 && k < sequence.length - 1) {
      phases.push({ type: 'dwell', stop, along: stop.along, start: clock, duration: dwell });
      clock += dwell;
    }
    const next = sequence[k + 1];
    if (next) {
      const duration = Math.max(1, Math.abs(next.along - stop.along) / speed);
      phases.push({ type: 'move', fromAlong: stop.along, toAlong: next.along, toStop: next, start: clock, duration });
      clock += duration;
    }
  });

  const timeline = { sequence, phases, arrivals, total: clock };
  byDirection[direction] = timeline;
  return timeline;
}

function tripWindow(trip) {
  const startMs = Date.parse(trip.start_at);
  const endMs = Date.parse(trip.end_at);
  return { startMs, endMs, seconds: Math.max(1, (endMs - startMs) / 1000) };
}

// Where a trip's bus is at `nowMs` (null when the trip is not running)
export function getTripState(track, trip, nowMs = Date.now()) {
  const { startMs, endMs, seconds } = tripWindow(trip);
  if (nowMs < startMs || nowMs >= endMs) return null;

  const direction = trip.direction === 'backward' ? 'backward' : 'forward';
  const { sequence, phases, arrivals, total } = tripTimeline(track, direction);
  const scale = total / seconds; // timeline seconds per real second
  const t = ((nowMs - startMs) / 1000) * scale;

  let idx = phases.findIndex((p) => t < p.start + p.duration);
  if (idx === -1) idx = phases.length - 1;
  const phase = phases[idx];
  const elapsed = t - phase.start;
  const along = phase.type === 'dwell'
    ? phase.along
    : phase.fromAlong + (phase.toAlong - phase.fromAlong) * Math.min(1, elapsed / phase.duration);
  const atStop = phase.type === 'dwell' ? phase.stop : null;

  const upcoming = [];
  sequence.forEach((stop, k) => {
    if (arrivals[k] > t && stop !== atStop) {
      upcoming.push({ stop, etaSeconds: (arrivals[k] - t) / scale });
    }
  });

  return {
    ...pointAt(track, along),
    along,
    direction,
    status: atStop ? 'at_stop' : 'moving',
    atStop,
    departsInSeconds: atStop ? (phase.start + phase.duration - t) / scale : null,
    nextStop: upcoming[0]?.stop ?? null,
    nextStopEtaSeconds: upcoming[0]?.etaSeconds ?? null,
    upcoming,
    from: sequence[0],
    to: sequence.at(-1),
    progress: Math.min(1, t / total),
  };
}

// Time (ms) the trip's bus reaches each stop, indexed like track.stops
export function getTripStopTimes(track, trip) {
  const { startMs, seconds } = tripWindow(trip);
  const direction = trip.direction === 'backward' ? 'backward' : 'forward';
  const { sequence, arrivals, total } = tripTimeline(track, direction);
  const times = new Array(track.stops.length);
  sequence.forEach((stop, k) => {
    times[stop.index] = startMs + (arrivals[k] / total) * seconds * 1000;
  });
  return times;
}

// Next bus at a stop from the given trips of this route: { atMs, trip } or null.
// Pass direction ('forward' or 'backward') to only look at that side of the road.
export function getNextTripArrival(track, trips, stopIndex, nowMs = Date.now(), direction = null) {
  let best = null;
  for (const trip of trips) {
    if (direction && trip.direction !== direction) continue;
    const atMs = getTripStopTimes(track, trip)[stopIndex];
    // A bus standing at the stop right now still counts (30 s grace)
    if (atMs >= nowMs - 30000 && (!best || atMs < best.atMs)) best = { atMs, trip };
  }
  return best;
}

// ---------- Station (depot) ----------
//
// Routes with a station loop: station -> first stop -> ... -> last stop ->
// station, rest there, go again. The drives to and from the station carry no
// passengers; they get their own small tracks so the bus can be drawn on them.

// { depotId, name, lat, lng, restMinutes, outTrack, inTrack } or null
export function buildDepot(route, track) {
  const d = route.depot;
  if (!d || !isCoord(d) || !track) return null;
  const station = { name: d.name, lat: d.lat, lng: d.lng };
  const first = track.stops[0];
  const last = track.stops.at(-1);
  const leg = (points, from, to) => buildTrack({
    route_id: route.route_id,
    route_name: route.route_name,
    points: (points || []).length >= 2 ? points : [{ ...from, order: 0 }, { ...to, order: 1 }],
    stops: [{ ...from, order: 0 }, { ...to, order: 1 }],
  }, { dwellSeconds: 0 });
  return {
    depotId: d.depot_id,
    name: d.name,
    lat: d.lat,
    lng: d.lng,
    restMinutes: d.rest_minutes,
    outTrack: leg(d.out_points, station, { name: first.name, lat: first.lat, lng: first.lng }),
    inTrack: leg(d.in_points, { name: last.name, lat: last.lat, lng: last.lng }, station),
  };
}

// Buses that are not driving right now and where they are standing:
// - at the station (their next drive leaves the station), or
// - at an end stop, when their next passenger trip leaves within `windowMinutes`.
// `trips` are all trips (passenger and station drives).
export const WAITING_WINDOW_MINUTES = 20;

export function getWaitingBuses(tracksById, trips, nowMs = Date.now(), windowMinutes = WAITING_WINDOW_MINUTES) {
  const running = new Set();
  const byBus = new Map();
  for (const trip of trips) {
    const start = Date.parse(trip.start_at);
    const end = Date.parse(trip.end_at);
    if (start <= nowMs && nowMs < end) running.add(trip.bus_code);
    else if (start > nowMs) {
      if (!byBus.has(trip.bus_code)) byBus.set(trip.bus_code, []);
      byBus.get(trip.bus_code).push(trip);
    }
  }

  const waiting = [];
  for (const [busCode, upcoming] of byBus) {
    if (running.has(busCode)) continue;
    upcoming.sort((a, b) => Date.parse(a.start_at) - Date.parse(b.start_at));
    const next = upcoming[0];
    const track = tracksById.get(next.route_id);
    if (!track) continue;
    const departsAtMs = Date.parse(next.start_at);
    const type = next.trip_type || 'passenger';

    if (type === 'depot_out') {
      if (!track.depot) continue;
      // Its passenger trip starts at the first stop once the drive is done
      const service = upcoming.find((t) => (t.trip_type || 'passenger') === 'passenger') ?? null;
      waiting.push({
        trip: service ?? next,
        track,
        atDepot: true,
        depot: track.depot,
        stop: track.stops[0],
        departsAtMs,
        serviceStartMs: service ? Date.parse(service.start_at) : null,
      });
      continue;
    }
    if (type !== 'passenger' || departsAtMs - nowMs > windowMinutes * 60000) continue;
    const stop = next.direction === 'backward' ? track.stops.at(-1) : track.stops[0];
    waiting.push({ trip: next, track, atDepot: false, stop, departsAtMs, serviceStartMs: departsAtMs });
  }
  return waiting.sort((a, b) => a.departsAtMs - b.departsAtMs);
}

export function formatDuration(seconds) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

// "Route 24" → "24"
export function routeNumber(routeName, routeId) {
  return String(routeName).replace(/\D/g, '') || String(routeId);
}

// The stop closest to the user across the given tracks
export function findNearestStop(tracks, location) {
  let best = null;
  for (const track of tracks) {
    for (const stop of track.stops) {
      const distance = distanceMeters(location, stop);
      if (!best || distance < best.distance) best = { stop, track, distance };
    }
  }
  return best;
}

export function formatEta(seconds) {
  if (seconds == null) return '';
  if (seconds < 45) return 'Arriving';
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}

export function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

// ---------- Buses at the station ----------
// Every bus of a station route that is not on a trip right now: resting before its
// next loop, or parked (before the first / after the last trip of the day).
// routes: from the API (each has route_id and bus_codes). Each bus gets its own spot
// in a small ring around the station so the icons never sit on top of each other.
export function getStationBuses(tracksById, routes, trips, nowMs = Date.now()) {
  const busy = new Set(trips
    .filter((t) => Date.parse(t.start_at) <= nowMs && nowMs < Date.parse(t.end_at))
    .map((t) => t.bus_code));
  const out = [];
  for (const route of routes) {
    const track = tracksById.get(route.route_id);
    if (!track?.depot) continue;
    const here = (route.bus_codes || []).filter((code) => !busy.has(code));
    here.forEach((busCode, i) => {
      const nextTrip = trips
        .filter((t) => t.bus_code === busCode && Date.parse(t.start_at) > nowMs)
        .sort((a, b) => Date.parse(a.start_at) - Date.parse(b.start_at))[0] ?? null;
      const angle = (i / Math.max(1, here.length)) * 2 * Math.PI - Math.PI / 2;
      const ring = here.length > 1 ? 0.00045 : 0.00035;
      out.push({
        busCode,
        track,
        depot: track.depot,
        nextTrip,
        departsAtMs: nextTrip ? Date.parse(nextTrip.start_at) : null,
        lat: track.depot.lat + ring * Math.sin(angle),
        lng: track.depot.lng + ring * Math.cos(angle),
      });
    });
  }
  return out;
}