import assert from 'node:assert/strict';
import test from 'node:test';
import {
  tripMinutes, requiredBuses, parseTime, formatTime, planTrips, zonedTimeMs,
  localDate, addDays, dayOfWeek, stopOffsetsMinutes,
} from '../../src/provider/utils/tripPlanner.js';
import { validateSchedule, validateStops } from '../../src/provider/modules/routes/providerRoutes.service.js';

const MIN = 60 * 1000;
const TZ = 'Africa/Cairo';

test('trip time and buses needed', () => {
  // 10 km at 30 km/h = 20 min, plus 3 middle stops x 20 s = 1 min
  assert.equal(tripMinutes(10000, 5), 21);
  assert.equal(tripMinutes(0, 2), 1);
  // Out and back with the default 4 min rest: 2 x (21 + 4) = 50 min; a bus every 15 min -> 4 buses
  assert.equal(requiredBuses(21, 15), 4);
  assert.equal(requiredBuses(21, 10), 5);
  // Explicit 10 min rest still works: 2 x (21 + 10) = 62 min -> 5 buses
  assert.equal(requiredBuses(21, 15, { restMinutes: 10 }), 5);
  // Station loop: buses run continuously, so any number of buses (at least 1) works
  assert.equal(requiredBuses(6, 15, { restMinutes: 10, depotOutMinutes: 4, depotInMinutes: 1 }), 1);
});

test('times and dates in Cairo', () => {
  assert.equal(parseTime('06:30'), 390);
  assert.equal(parseTime('06:30:00'), 390);
  assert.equal(parseTime('24:00'), null);
  assert.equal(formatTime(390), '06:30');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(dayOfWeek('2026-11-25'), 3); // Wednesday
  const ms = zonedTimeMs('2026-11-25', 8 * 60, TZ); // 08:00 Cairo
  assert.equal(new Date(ms).toISOString(), '2026-11-25T06:00:00.000Z');
  assert.equal(localDate(ms, TZ), '2026-11-25');
});

test('stop offsets end at the trip time', () => {
  const offsets = stopOffsetsMinutes([0, 2500, 5000], 11);
  assert.equal(offsets[0], 0);
  assert.equal(offsets.at(-1), 11);
  assert.ok(offsets[1] > 0 && offsets[1] < 11);
});

test('a bus leaves EACH end every 15 min; buses alternate ends and never overlap', () => {
  const { trips, error } = planTrips({
    schedule: { serviceStart: 8 * 60, serviceEnd: 9 * 60, frequency: 15, days: [3], tripMin: 21 },
    busIds: [1, 2, 3, 4, 5, 6, 7, 8],
    fromMs: 0,
    dates: ['2026-11-25', '2026-11-26'], // only Wednesday is a service day
    tz: TZ,
  });
  assert.equal(error, undefined);
  // 08:00, 08:15, 08:30, 08:45, 09:00 from both ends
  assert.equal(trips.length, 10);
  for (const direction of ['forward', 'backward']) {
    const starts = trips.filter((t) => t.direction === direction).map((t) => t.start_ms);
    assert.equal(starts.length, 5);
    for (let i = 1; i < starts.length; i++) {
      assert.equal(starts[i] - starts[i - 1], 15 * MIN, `${direction}: evenly every 15 minutes`);
    }
  }
  // A bus starts its next trip from where the last one ended, after resting
  const byBus = {};
  for (const t of [...trips].sort((a, b) => a.start_ms - b.start_ms)) {
    const prev = byBus[t.bus_id];
    if (prev) {
      assert.ok(t.start_ms >= prev.end_ms, 'turns around before the next trip');
      assert.notEqual(t.direction, prev.direction, 'goes back the other way');
    }
    byBus[t.bus_id] = t;
  }
});

test('depot drives are planned around passenger trips', () => {
  const { trips, error } = planTrips({
    schedule: {
      serviceStart: 8 * 60, serviceEnd: 8 * 60, frequency: 15, days: [3], tripMin: 20,
      restMinutes: 15, depotOutMinutes: 5, depotInMinutes: 5,
    },
    busIds: [1, 2, 3, 4],
    fromMs: 0,
    dates: ['2026-11-25'],
    tz: TZ,
  });
  assert.equal(error, undefined);
  assert.ok(trips.some((t) => t.trip_type === 'depot_out'), 'has a depot-out drive');
  assert.ok(trips.some((t) => t.trip_type === 'depot_in'), 'has a depot-in drive');
  assert.equal(trips.filter((t) => t.trip_type === 'passenger').length, 1);
  for (const drive of trips.filter((t) => t.trip_type !== 'passenger')) {
    assert.ok(drive.end_ms - drive.start_ms === 5 * MIN, 'depot drive lasts 5 minutes');
  }
});

test('station loop: 3 buses, 4 min rest -> leave 4 min apart, each loops non-stop', () => {
  // cycle = 4 out + 6 trip + 1 back + 4 rest = 15 min
  const { trips, error } = planTrips({
    schedule: {
      serviceStart: 8 * 60, serviceEnd: 9 * 60, frequency: 15, days: [3], tripMin: 6,
      restMinutes: 4, depotOutMinutes: 4, depotInMinutes: 1,
    },
    busIds: [3, 1, 2],
    fromMs: 0,
    dates: ['2026-11-25'],
    tz: TZ,
  });
  assert.equal(error, undefined);
  const day = zonedTimeMs('2026-11-25', 8 * 60, TZ);
  const departures = trips.filter((t) => t.trip_type === 'passenger')
    .map((t) => `${t.bus_id}@${(t.start_ms - day) / MIN}`);
  // bus 1 at +0, bus 2 at +4, bus 3 at +8, then each again every 15 minutes
  assert.deepEqual(departures, [
    '1@0', '2@4', '3@8', '1@15', '2@19', '3@23', '1@30', '2@34', '3@38', '1@45', '2@49', '3@53', '1@60',
  ]);
  // Every bus rests exactly 4 minutes at the station between loops
  const byBus = {};
  for (const t of trips) (byBus[t.bus_id] ??= []).push(t);
  for (const list of Object.values(byBus)) {
    for (let i = 0; i + 1 < list.length; i++) {
      if (list[i].trip_type === 'depot_in') assert.equal(list[i + 1].start_ms - list[i].end_ms, 4 * MIN);
    }
  }
});

test('station loop: last stop -> station -> 10 min rest -> first stop again', () => {
  const { trips, error } = planTrips({
    schedule: {
      serviceStart: 8 * 60, serviceEnd: 10 * 60, frequency: 15, days: [3], tripMin: 6,
      restMinutes: 10, depotOutMinutes: 4, depotInMinutes: 1,
    },
    busIds: [1, 2],
    fromMs: 0,
    dates: ['2026-11-25'],
    tz: TZ,
  });
  assert.equal(error, undefined);
  const passenger = trips.filter((t) => t.trip_type === 'passenger');
  // cycle 21 min, buses 10 min apart: bus 1 at +0,21,…,105 and bus 2 at +10,31,…,115
  assert.equal(passenger.length, 12);
  assert.ok(passenger.every((t) => t.direction === 'forward'), 'always first stop -> last stop');

  const byBus = {};
  for (const t of trips) (byBus[t.bus_id] ??= []).push(t);
  for (const list of Object.values(byBus)) {
    list.sort((a, b) => a.start_ms - b.start_ms);
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      const next = list[i + 1];
      if (t.trip_type === 'depot_out') assert.equal(next.trip_type, 'passenger');
      if (t.trip_type === 'passenger') {
        assert.equal(next.trip_type, 'depot_in', 'goes to the station after the last stop');
        assert.equal(next.start_ms, t.end_ms);
      }
      if (t.trip_type === 'depot_in' && next) {
        assert.equal(next.trip_type, 'depot_out');
        assert.equal(next.start_ms - t.end_ms, 10 * MIN, 'rests exactly 10 minutes at the station');
      }
    }
  }
});

test('paired stops keep their twin coordinates', () => {
  const stops = validateStops([
    { name: 'A', lat: 30.0, lng: 31.0, twin_lat: 30.00015, twin_lng: 31.00015 },
    { name: 'B', lat: 30.002, lng: 31.002, twin_lat: 30.00215, twin_lng: 31.00215 },
  ]);
  assert.equal(stops[0].twin_lat, 30.00015);
  assert.equal(stops[1].twin_lng, 31.00215);
});

test('reports when there are not enough buses', () => {
  const { trips, error } = planTrips({
    schedule: { serviceStart: 8 * 60, serviceEnd: 9 * 60, frequency: 10, days: [3], tripMin: 30 },
    busIds: [1],
    fromMs: 0,
    dates: ['2026-11-25'],
    tz: TZ,
  });
  assert.equal(trips.length, 0);
  assert.match(error, /Not enough free buses/);
});

test('skips trips before fromMs', () => {
  const fromMs = zonedTimeMs('2026-11-25', 8 * 60 + 20, TZ);
  const { trips } = planTrips({
    schedule: { serviceStart: 8 * 60, serviceEnd: 9 * 60, frequency: 15, days: [3], tripMin: 10 },
    busIds: [1, 2, 3, 4],
    fromMs,
    dates: ['2026-11-25'],
    tz: TZ,
  });
  assert.equal(trips[0].start_ms, zonedTimeMs('2026-11-25', 8 * 60 + 30, TZ));
});

test('schedule input checks', () => {
  const ok = { service_start: '06:00', service_end: '22:00', frequency_minutes: 15, service_days: [6, 0, 0, 1], bus_ids: ['7'] };
  assert.deepEqual(validateSchedule(ok), { ...ok, service_days: [0, 1, 6], bus_ids: [7] });
  assert.equal(validateSchedule(null), null);
  assert.throws(() => validateSchedule({ ...ok, frequency_minutes: 5 }), /at least 10 minutes apart/);
  assert.throws(() => validateSchedule({ ...ok, service_end: '05:00' }), /after the start/);
  assert.throws(() => validateSchedule({ ...ok, service_days: [] }), /service day/);
});

test('stop input checks', () => {
  const a = { name: 'A', lat: 30.01, lng: 31.70 };
  const b = { name: 'B', lat: 30.02, lng: 31.71 };
  assert.equal(validateStops([a, b]).length, 2);
  assert.throws(() => validateStops([a]), /at least 2 stops/);
  assert.throws(() => validateStops([a, { ...b, name: ' ' }]), /Give stop 2 a name/);
  assert.throws(() => validateStops([a, { ...a, name: 'A2' }]), /too close together/);
});
