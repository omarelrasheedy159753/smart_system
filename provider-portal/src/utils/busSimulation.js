// Where the buses of one route are at a given moment, worked out from the
// day's trips (rounds). There is no GPS: a trip's bus drives its path at an
// even pace, stops a short time at each middle stop, and its timeline is
// stretched to fit exactly between the trip's start and end time, so delays
// set by the provider move the bus too.
//
// - Outbound trips drive the forward path and stop at the stops.
// - Return trips drive the Line B (backward) path and stop at the stops on the
//   other side of the road (twin_lat / twin_lng) when they are set.
// - Depot trips drive the depot_out / depot_in paths.

const EARTH_RADIUS_M = 6371000
export const DWELL_SECONDS = 20
const SPEED_MS = 30 / 3.6 // only the ratio between legs matters

const toRad = (deg) => (deg * Math.PI) / 180
const isCoord = (p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lng)

export function distanceMeters(a, b) {
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)))
}

// Closest spot to p on segment a→b: t in [0, 1] and the distance to it
function projectOnSegment(p, a, b) {
  const kx = Math.cos(toRad((a.lat + b.lat) / 2))
  const dx = (b.lng - a.lng) * kx
  const dy = b.lat - a.lat
  const len2 = dx * dx + dy * dy
  let t = len2 === 0 ? 0 : (((p.lng - a.lng) * kx) * dx + (p.lat - a.lat) * dy) / len2
  t = Math.max(0, Math.min(1, t))
  const q = { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t }
  return { t, distance: distanceMeters(p, q) }
}

// A drivable path: points plus distance from the start to each point
function makePath(points) {
  const path = (points || []).filter(isCoord)
  if (path.length < 2) return null
  const cumulative = [0]
  for (let i = 1; i < path.length; i++) cumulative.push(cumulative[i - 1] + distanceMeters(path[i - 1], path[i]))
  const length = cumulative.at(-1)
  return length < 1 ? null : { path, cumulative, length }
}

export function pointAt(line, along) {
  const { path, cumulative, length } = line
  const d = Math.max(0, Math.min(length, along))
  let lo = 0
  let hi = cumulative.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (cumulative[mid] <= d) lo = mid
    else hi = mid
  }
  const seg = cumulative[hi] - cumulative[lo]
  const t = seg > 0 ? (d - cumulative[lo]) / seg : 0
  return {
    lat: path[lo].lat + (path[hi].lat - path[lo].lat) * t,
    lng: path[lo].lng + (path[hi].lng - path[lo].lng) * t,
  }
}

// One direction of the route: its path, the stops in driving order placed on
// it, and the trip timeline (drive legs + short stops at middle stops)
function buildLine(points, stops) {
  const line = makePath(points.length >= 2 ? points : stops)
  if (!line || stops.length < 2) return null

  let fromSegment = 0
  let prevAlong = 0
  line.stops = stops.map((stop) => {
    let best = { distance: Infinity, along: prevAlong, segment: fromSegment }
    for (let s = fromSegment; s < line.path.length - 1; s++) {
      const { t, distance } = projectOnSegment(stop, line.path[s], line.path[s + 1])
      if (distance < best.distance) {
        best = { distance, along: line.cumulative[s] + t * (line.cumulative[s + 1] - line.cumulative[s]), segment: s }
      }
    }
    fromSegment = best.segment
    prevAlong = Math.max(prevAlong, best.along)
    return { ...stop, along: prevAlong }
  })

  const phases = []
  const arrivals = [] // timeline seconds to reach each stop
  let clock = 0
  line.stops.forEach((stop, k) => {
    arrivals.push(clock)
    if (k > 0 && k < line.stops.length - 1) {
      phases.push({ type: 'dwell', stopK: k, along: stop.along, start: clock, duration: DWELL_SECONDS })
      clock += DWELL_SECONDS
    }
    const next = line.stops[k + 1]
    if (next) {
      const duration = Math.max(1, (next.along - stop.along) / SPEED_MS)
      phases.push({ type: 'move', fromAlong: stop.along, toAlong: next.along, toK: k + 1, start: clock, duration })
      clock += duration
    }
  })
  line.phases = phases
  line.arrivals = arrivals
  line.total = clock
  return line
}

/** Everything needed to place buses on this route (from the route detail API). */
export function buildRouteTracks(route) {
  const stops = (route.stops || [])
    .map((s, i) => ({ index: i, stopId: s.stop_id, name: s.name || `Stop ${i + 1}`, lat: s.lat, lng: s.lng }))
    .filter(isCoord)
  const backStops = [...stops].reverse().map((s) => {
    const raw = route.stops[s.index]
    return Number.isFinite(raw.twin_lat) && Number.isFinite(raw.twin_lng)
      ? { ...s, lat: raw.twin_lat, lng: raw.twin_lng }
      : s
  })
  const paths = route.paths || {}
  const forwardPoints = paths.forward?.length >= 2 ? paths.forward : (route.points || [])
  const forward = buildLine(forwardPoints, stops)
  const backwardPoints = paths.backward?.length >= 2 ? paths.backward : [...(forward?.path || [])].reverse()
  const backward = buildLine(backwardPoints, backStops)
  const depotOut = makePath(paths.depot_out)
  const depotIn = makePath(paths.depot_in)
  const depot = depotOut ? depotOut.path[0] : depotIn ? depotIn.path.at(-1) : null
  return { forward, backward, depotOut, depotIn, depot, stopCount: stops.length }
}

function tripWindow(trip) {
  const startMs = Date.parse(trip.start_at)
  const endMs = Date.parse(trip.end_at)
  return { startMs, endMs, seconds: Math.max(1, (endMs - startMs) / 1000) }
}

const lineFor = (tracks, trip) => (trip.direction === 'backward' ? tracks.backward : tracks.forward)

// A passenger trip in progress
function passengerState(tracks, trip, nowMs) {
  const line = lineFor(tracks, trip)
  const { startMs, endMs, seconds } = tripWindow(trip)
  const base = {
    kind: 'trip',
    trip,
    elapsedSeconds: (nowMs - startMs) / 1000,
    totalSeconds: seconds,
    progress: Math.min(1, (nowMs - startMs) / (endMs - startMs)),
  }
  if (!line) return { ...base, status: 'moving', lat: null, lng: null }

  const scale = line.total / seconds // timeline seconds per real second
  const t = ((nowMs - startMs) / 1000) * scale
  let idx = line.phases.findIndex((p) => t < p.start + p.duration)
  if (idx === -1) idx = line.phases.length - 1
  const phase = line.phases[idx]
  const elapsed = t - phase.start
  const along = phase.type === 'dwell'
    ? phase.along
    : phase.fromAlong + (phase.toAlong - phase.fromAlong) * Math.min(1, elapsed / phase.duration)
  const atK = phase.type === 'dwell' ? phase.stopK : null
  const nextK = phase.type === 'dwell' ? phase.stopK + 1 : phase.toK

  return {
    ...base,
    ...pointAt(line, along),
    status: atK != null ? 'at_stop' : 'moving',
    atStop: atK != null ? line.stops[atK] : null,
    departsInSeconds: atK != null ? (phase.start + phase.duration - t) / scale : null,
    nextStop: line.stops[nextK] ?? null,
    nextStopEtaSeconds: line.stops[nextK] ? (line.arrivals[nextK] - t) / scale : null,
    // Every stop of this trip with the time the bus gets there
    stops: line.stops.map((stop, k) => ({
      stop,
      atMs: startMs + (line.arrivals[k] / scale) * 1000,
      passed: line.arrivals[k] < t && k !== atK,
      current: k === atK,
    })),
  }
}

// A drive between the depot and the route
function depotState(tracks, trip, nowMs) {
  const { startMs, endMs, seconds } = tripWindow(trip)
  const progress = Math.min(1, Math.max(0, (nowMs - startMs) / (endMs - startMs)))
  const path = trip.trip_type === 'depot_out' ? tracks.depotOut : tracks.depotIn
  const pos = path ? pointAt(path, progress * path.length) : { lat: null, lng: null }
  return {
    kind: 'trip',
    trip,
    ...pos,
    status: trip.trip_type === 'depot_out' ? 'to_route' : 'to_depot',
    elapsedSeconds: (nowMs - startMs) / 1000,
    totalSeconds: seconds,
    progress,
    nextStopEtaSeconds: (endMs - nowMs) / 1000,
  }
}

// Where a trip ends
function endPlace(tracks, trip) {
  if (trip.trip_type === 'depot_in') return { place: 'depot', ...(tracks.depot || { lat: null, lng: null }) }
  if (trip.trip_type === 'depot_out') {
    const stop = tracks.forward?.stops[0]
    return { place: 'stop', stop, lat: stop?.lat ?? null, lng: stop?.lng ?? null }
  }
  const stop = lineFor(tracks, trip)?.stops.at(-1)
  return { place: 'stop', stop, lat: stop?.lat ?? null, lng: stop?.lng ?? null }
}

// Where a trip starts
function startPlace(tracks, trip) {
  if (trip.trip_type === 'depot_out') return { place: 'depot', ...(tracks.depot || { lat: null, lng: null }) }
  if (trip.trip_type === 'depot_in') {
    const stop = tracks.backward?.stops.at(-1)
    return { place: 'stop', stop, lat: stop?.lat ?? null, lng: stop?.lng ?? null }
  }
  const stop = lineFor(tracks, trip)?.stops[0]
  return { place: 'stop', stop, lat: stop?.lat ?? null, lng: stop?.lng ?? null }
}

/**
 * State of one bus at `nowMs`, given that bus's trips (any order, cancelled
 * ones are ignored). Status is one of:
 * moving | at_stop | to_route | to_depot | resting | depot | off_duty | idle
 */
export function getBusState(tracks, busTrips, nowMs) {
  const trips = busTrips
    .filter((t) => t.state !== 'cancelled' && t.status !== 'cancelled')
    .sort((a, b) => Date.parse(a.start_at) - Date.parse(b.start_at))
  if (!trips.length) return { kind: 'none', status: 'idle', lat: null, lng: null }

  const current = trips.find((t) => Date.parse(t.start_at) <= nowMs && nowMs < Date.parse(t.end_at))
  if (current) {
    return (current.trip_type || 'passenger') === 'passenger'
      ? passengerState(tracks, current, nowMs)
      : depotState(tracks, current, nowMs)
  }

  const prev = [...trips].reverse().find((t) => Date.parse(t.end_at) <= nowMs) || null
  const next = trips.find((t) => Date.parse(t.start_at) > nowMs) || null
  const sinceMs = prev ? Date.parse(prev.end_at) : null
  const extra = {
    kind: 'idle',
    prevTrip: prev,
    nextTrip: next,
    restSeconds: sinceMs != null ? (nowMs - sinceMs) / 1000 : null,
    nextInSeconds: next ? (Date.parse(next.start_at) - nowMs) / 1000 : null,
  }

  // Where the bus is between trips
  const place = prev ? endPlace(tracks, prev) : startPlace(tracks, next)
  if (place.place === 'depot') return { ...extra, ...place, status: 'depot' }
  if (!next) return { ...extra, ...place, status: 'off_duty' }
  return { ...extra, ...place, status: 'resting' }
}

/** Trips grouped by bus code, in the order the buses first appear. */
export function tripsByBus(trips) {
  const map = new Map()
  for (const t of trips) {
    if (!map.has(t.bus_code)) map.set(t.bus_code, [])
    map.get(t.bus_code).push(t)
  }
  return map
}

export function formatSeconds(seconds) {
  if (seconds == null || !Number.isFinite(seconds)) return ''
  const s = Math.max(0, Math.round(seconds))
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60)
  if (m < 60) return s % 60 && m < 10 ? `${m} min ${s % 60} s` : `${m} min`
  return `${Math.floor(m / 60)} h ${m % 60} min`
}
