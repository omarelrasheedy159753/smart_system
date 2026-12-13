-- ============================================================
-- 005_route_schedules.sql
-- Route schedules set by providers, the buses assigned to each route,
-- and the direction of each trip (rounds).
-- Times are local Egypt time (Africa/Cairo).
-- Only adds; nothing is deleted. Safe to run more than once.
-- ============================================================

BEGIN;

-- ---------- routes: service hours, frequency, days ----------
ALTER TABLE routes ADD COLUMN IF NOT EXISTS service_start     TIME;
ALTER TABLE routes ADD COLUMN IF NOT EXISTS service_end       TIME;
ALTER TABLE routes ADD COLUMN IF NOT EXISTS frequency_minutes INTEGER;
-- Days of the week: 0 = Sunday ... 6 = Saturday
ALTER TABLE routes ADD COLUMN IF NOT EXISTS service_days      SMALLINT[];
-- Trip time in minutes (from the road length), saved when the route is saved
ALTER TABLE routes ADD COLUMN IF NOT EXISTS trip_minutes      INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'routes_frequency_check') THEN
    ALTER TABLE routes ADD CONSTRAINT routes_frequency_check
      CHECK (frequency_minutes IS NULL OR frequency_minutes BETWEEN 10 AND 240);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'routes_service_hours_check') THEN
    ALTER TABLE routes ADD CONSTRAINT routes_service_hours_check
      CHECK (service_start IS NULL OR service_end IS NULL OR service_end > service_start);
  END IF;
END $$;

-- ---------- route_buses: which buses run a route ----------
CREATE TABLE IF NOT EXISTS route_buses (
    route_id INTEGER NOT NULL REFERENCES routes(route_id) ON DELETE CASCADE,
    bus_id   INTEGER NOT NULL REFERENCES buses(bus_id)   ON DELETE CASCADE,
    PRIMARY KEY (route_id, bus_id)
);
CREATE INDEX IF NOT EXISTS idx_route_buses_bus ON route_buses(bus_id);

-- ---------- rounds: direction of the trip ----------
-- forward = first stop -> last stop, backward = last stop -> first stop
ALTER TABLE rounds ADD COLUMN IF NOT EXISTS direction VARCHAR(10) NOT NULL DEFAULT 'forward';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rounds_direction_check') THEN
    ALTER TABLE rounds ADD CONSTRAINT rounds_direction_check CHECK (direction IN ('forward', 'backward'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_rounds_route_start ON rounds(route_id, date_time_start);

-- ---------- 10-minute gap per route AND direction ----------
-- A bus leaves each end of the route every X minutes, so two buses in
-- opposite directions may start at the same time. Buses going the SAME way
-- on the same route must start at least 10 minutes apart.
-- (Replaces rounds_min_gap_per_route from 004_transport_management.sql.)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rounds_min_gap_per_route') THEN
    ALTER TABLE rounds DROP CONSTRAINT rounds_min_gap_per_route;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rounds_min_gap_per_direction') THEN
    ALTER TABLE rounds ADD CONSTRAINT rounds_min_gap_per_direction
      EXCLUDE USING gist (
        route_id WITH =,
        direction WITH =,
        round_start_gap(date_time_start) WITH &&
      ) WHERE (status <> 'cancelled');
  END IF;
END $$;

COMMIT;
