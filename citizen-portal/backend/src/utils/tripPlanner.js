// utils/tripPlanner.js — turns a route schedule into trips (rounds)
//
// A bus drives the route at SPEED_KMH and stops DWELL_SECONDS at each middle
// stop. Times are local service time (Africa/Cairo by default).
//
// Route WITH a station (depot) — a loop:
//   station -> first stop -> ... -> last stop -> station, rest LAYOVER_MINUTES, repeat.
// Route WITHOUT a station: the bus rests at the end and drives back the other way.

export const SPEED_KMH = 30;
export const DWELL_SECONDS = 20;
export const LAYOVER_MINUTES = 4;
// Passenger trips on the same route and direction never leave in the same minute
// (matches the rounds_min_gap_passenger rule in the database)
export const MIN_GAP_MINUTES = 1;
// Out-and-back routes (no station) run on a fixed frequency of at least this many minutes
export const MIN_FREQUENCY_MINUTES = 10;
export const PLAN_DAYS = 7;
export const SERVICE_TIME_ZONE = process.env.SERVICE_TIME_ZONE || 'Africa/Cairo';

const MINUTE_MS = 60 * 1000;

// Whole minutes a trip takes from first stop to last stop
export function tripMinutes(distanceMeters, stopCount) {
  const driveSeconds = distanceMeters / ((SPEED_KMH * 1000) / 3600);
  const dwellSeconds = DWELL_SECONDS * Math.max(0, stopCount - 2);
  return Math.max(1, Math.ceil((driveSeconds + dwellSeconds) / 60));
}

// Buses needed so a trip leaves every `frequency` minutes from each end.
// Station loops run continuously with whatever buses are assigned, so one is enough.
export function requiredBuses(tripMin, frequency, extra = {}) {
  if (isDepotLoop(extra)) return 1;
  return Math.ceil(cycleMinutes(tripMin, extra) / frequency);
}

// True when buses loop through a station (depot) instead of turning around
export function isDepotLoop(extra = {}) {
  return (extra.depotOutMinutes ?? 0) > 0 || (extra.depotInMinutes ?? 0) > 0;
}

// Minutes one bus needs before it can start the same trip again
export function cycleMinutes(tripMin, extra = {}) {
  const rest = extra.restMinutes ?? LAYOVER_MINUTES;
  // Station loop: drive out + first->last stop + drive back + rest at the station
  if (isDepotLoop(extra)) {
    return (extra.depotOutMinutes ?? 0) + tripMin + (extra.depotInMinutes ?? 0) + rest;
  }
  // Out and back, resting at each end
  return 2 * (tripMin + rest);
}

// Minutes after the first stop at which the bus reaches each stop (forward)
export function stopOffsetsMinutes(stopAlongMeters, tripMin) {
  const speed = (SPEED_KMH * 1000) / 3600;
  // Middle stops already passed (each adds a short stop)
  const raw = stopAlongMeters.map((along, i) => along / speed + DWELL_SECONDS * Math.max(0, i - 1));
  const total = raw.at(-1) || 1;
  // Scale so the last stop matches the (rounded) trip time
  return raw.map((s) => Math.round((s / total) * tripMin * 10) / 10);
}

// "06:30" or "06:30:00" -> 390
export function parseTime(value) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)(?::00)?$/.exec(String(value ?? '').trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export function formatTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

// ---------- time zone helpers (no extra library) ----------
function zoneParts(ms, tz) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(new Date(ms));
  return Object.fromEntries(parts.map((p) => [p.type, p.value]));
}

function zoneOffsetMs(ms, tz) {
  const p = zoneParts(ms, tz);
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
}

// Local date "YYYY-MM-DD" in the service time zone
export function localDate(ms, tz = SERVICE_TIME_ZONE) {
  const p = zoneParts(ms, tz);
  return `${p.year}-${p.month}-${p.day}`;
}

// Absolute time of `minutes` after local midnight on `dateStr`
export function zonedTimeMs(dateStr, minutes, tz = SERVICE_TIME_ZONE) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const naive = Date.UTC(y, mo - 1, d, 0, minutes);
  let ms = naive - zoneOffsetMs(naive, tz);
  ms = naive - zoneOffsetMs(ms, tz); // second pass handles DST changes
  return ms;
}

export function addDays(dateStr, n) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, d + n)).toISOString().slice(0, 10);
}

// 0 = Sunday ... 6 = Saturday
export function dayOfWeek(dateStr) {
  return new Date(`${dateStr}T12:00:00Z`).getUTCDay();
}

/**
 * Plan trips for a schedule: a bus leaves EACH end of the route every
 * `frequency` minutes (forward from the first stop, backward from the last).
 * A bus that arrives at one end rests, then takes a trip back from there.
 *
 * schedule: { serviceStart (min), serviceEnd (min), frequency, days: [0..6], tripMin }
 * busIds:   buses that run the route
 * fromMs:   no trip starts before this time
 * dates:    local dates to plan
 * busState: optional { [busId]: { freeAt (ms), nextDirection } } — nextDirection is
 *           the end the bus is at ('forward' = first stop, 'backward' = last stop).
 *           Buses without a state can start at either end.
 * Returns { trips: [{ bus_id, start_ms, end_ms, direction }], error? }
 */
export function planTrips({ schedule, busIds, fromMs, dates, busState = {}, tz = SERVICE_TIME_ZONE }) {
  const { serviceStart, serviceEnd, frequency, days, tripMin } = schedule;
  const restMinutes = schedule.restMinutes ?? LAYOVER_MINUTES;
  const depotOutMinutes = schedule.depotOutMinutes ?? 0;
  const depotInMinutes = schedule.depotInMinutes ?? 0;
  if (isDepotLoop(schedule)) {
    return planDepotLoopTrips({ schedule, busIds, fromMs, dates, busState, tz, restMinutes, depotOutMinutes, depotInMinutes });
  }
  const state = new Map(busIds.map((id) => [id, {
    freeAt: busState[id]?.freeAt ?? -Infinity,
    at: busState[id]?.nextDirection ?? null, // null = can start at either end
  }]));
  const trips = [];

  // The bus that can leave from this end and has waited longest (fixed buses first)
  function pickBus(direction, start) {
    let chosen = null;
    for (const [id, s] of state) {
      const readyBy = (direction === 'forward' && depotOutMinutes > 0)
        ? start - depotOutMinutes * MINUTE_MS
        : start;
      if (s.freeAt > readyBy || (s.at !== null && s.at !== direction)) continue;
      if (chosen === null) { chosen = id; continue; }
      const c = state.get(chosen);
      const better = (s.at !== null && c.at === null)
        || ((s.at === null) === (c.at === null) && (s.freeAt < c.freeAt || (s.freeAt === c.freeAt && id < chosen)));
      if (better) chosen = id;
    }
    return chosen;
  }

  for (const date of dates) {
    if (!days.includes(dayOfWeek(date))) continue;
    for (let t = serviceStart; t <= serviceEnd; t += frequency) {
      const start = zonedTimeMs(date, t, tz);
      if (start < fromMs) continue;

      for (const direction of ['forward', 'backward']) {
        const chosen = pickBus(direction, start);
        if (chosen === null) {
          return {
            trips: [],
            error: `Not enough free buses for the ${formatTime(t)} trip on ${date}. Add a bus or use a longer frequency.`,
          };
        }
        const s = state.get(chosen);
        const end = start + tripMin * MINUTE_MS;
        if (direction === 'forward' && depotOutMinutes > 0) {
          trips.push({ bus_id: chosen, start_ms: start - depotOutMinutes * MINUTE_MS, end_ms: start, direction: 'forward', trip_type: 'depot_out' });
        }
        trips.push({ bus_id: chosen, start_ms: start, end_ms: end, direction, trip_type: 'passenger' });
        if (direction === 'backward' && depotInMinutes > 0) {
          trips.push({ bus_id: chosen, start_ms: end, end_ms: end + depotInMinutes * MINUTE_MS, direction: 'backward', trip_type: 'depot_in' });
        }
        if (direction === 'forward') {
          s.freeAt = end;
          s.at = 'backward';
        } else {
          s.freeAt = end + depotInMinutes * MINUTE_MS + restMinutes * MINUTE_MS;
          s.at = 'forward';
        }
      }
    }
  }
  return { trips };
}

// Minutes between the assigned buses' first departures on a station loop:
// the rest time (bus 1, then bus 2 `rest` min later, bus 3 `2 x rest` later…),
// shortened only when that would make a bus catch up with the one in front.
export function loopStaggerMinutes(cycle, busCount, restMinutes) {
  if (busCount <= 1) return 0;
  return Math.max(MIN_GAP_MINUTES, Math.min(restMinutes, Math.floor(cycle / busCount)));
}

/**
 * Station loop, continuous: every assigned bus runs non-stop —
 *   station -> first stop (depot_out), first -> last stop (passenger),
 *   last stop -> station (depot_in), rest `restMinutes` at the station, go again.
 * The buses start staggered (see loopStaggerMinutes), so with 3 buses and a
 * 4-minute rest the first departures are at +0, +4 and +8 minutes, and each bus
 * then repeats every cycle (out + trip + back + rest). `frequency` is not used.
 * busState[id].freeAt is when the bus is back at the station and rested.
 */
function planDepotLoopTrips({ schedule, busIds, fromMs, dates, busState, tz, restMinutes, depotOutMinutes, depotInMinutes }) {
  const { serviceStart, serviceEnd, days, tripMin } = schedule;
  const ids = [...busIds].sort((a, b) => a - b);
  const freeAt = new Map(ids.map((id) => [id, busState[id]?.freeAt ?? -Infinity]));
  const cycle = depotOutMinutes + tripMin + depotInMinutes + restMinutes;
  const stagger = loopStaggerMinutes(cycle, ids.length, restMinutes);
  const trips = [];
  // Passenger departures, one per minute at most (includes trips already kept in the database)
  const takenStarts = new Set((schedule.reservedStarts || []).map((ms) => Math.floor(ms / MINUTE_MS)));

  for (const date of dates) {
    if (!days.includes(dayOfWeek(date))) continue;
    const dayStart = zonedTimeMs(date, serviceStart, tz);
    const dayEnd = zonedTimeMs(date, serviceEnd, tz);

    ids.forEach((busId, k) => {
      // The bus's fixed slots: +k x stagger, then every cycle. A bus that is still busy
      // skips to its next slot, so the buses always stay the same distance apart.
      let start = dayStart + k * stagger * MINUTE_MS;
      while (start <= dayEnd) {
        const leaveStation = start - depotOutMinutes * MINUTE_MS;
        if (leaveStation < freeAt.get(busId)) {
          start += cycle * MINUTE_MS;
          continue;
        }
        // Never two buses leaving the first stop in the same minute
        if (takenStarts.has(Math.floor(start / MINUTE_MS))) {
          start += MINUTE_MS;
          continue;
        }
        const end = start + tripMin * MINUTE_MS;
        const backAtStation = end + depotInMinutes * MINUTE_MS;
        if (start >= fromMs) {
          if (depotOutMinutes > 0) {
            trips.push({ bus_id: busId, start_ms: leaveStation, end_ms: start, direction: 'forward', trip_type: 'depot_out' });
          }
          trips.push({ bus_id: busId, start_ms: start, end_ms: end, direction: 'forward', trip_type: 'passenger' });
          if (depotInMinutes > 0) {
            trips.push({ bus_id: busId, start_ms: end, end_ms: backAtStation, direction: 'forward', trip_type: 'depot_in' });
          }
          takenStarts.add(Math.floor(start / MINUTE_MS));
          freeAt.set(busId, backAtStation + restMinutes * MINUTE_MS);
        }
        start += cycle * MINUTE_MS;
      }
    });
  }
  trips.sort((a, b) => a.start_ms - b.start_ms || a.bus_id - b.bus_id);
  return { trips };
}

// The PLAN_DAYS local dates starting today
export function planDates(fromMs, count = PLAN_DAYS, tz = SERVICE_TIME_ZONE) {
  const today = localDate(fromMs, tz);
  return Array.from({ length: count }, (_, i) => addDays(today, i));
}
