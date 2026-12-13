-- ============================================================
-- 007_depot_round_trips.sql
-- Depot-based round trips, paired stops and trip types.
-- Only adds columns/rules; nothing is deleted. Idempotent.
-- ============================================================

BEGIN;

-- ---------- routes: depot + rest time ----------
ALTER TABLE routes ADD COLUMN IF NOT EXISTS depot_id INTEGER REFERENCES depots(depot_id) ON DELETE SET NULL;
ALTER TABLE routes ADD COLUMN IF NOT EXISTS rest_minutes INTEGER NOT NULL DEFAULT 15;
ALTER TABLE routes ADD COLUMN IF NOT EXISTS depot_out_minutes INTEGER NOT NULL DEFAULT 0;
ALTER TABLE routes ADD COLUMN IF NOT EXISTS depot_in_minutes  INTEGER NOT NULL DEFAULT 0;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'routes_rest_minutes_check') THEN
    ALTER TABLE routes ADD CONSTRAINT routes_rest_minutes_check CHECK (rest_minutes BETWEEN 1 AND 120);
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_routes_depot ON routes(depot_id);

-- ---------- route_stops: twin (parallel) stop + direction ----------
ALTER TABLE route_stops ADD COLUMN IF NOT EXISTS twin_latitude  DOUBLE PRECISION;
ALTER TABLE route_stops ADD COLUMN IF NOT EXISTS twin_longitude DOUBLE PRECISION;
ALTER TABLE route_stops ADD COLUMN IF NOT EXISTS direction VARCHAR(10) NOT NULL DEFAULT 'forward';
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'route_stops_direction_check') THEN
    ALTER TABLE route_stops ADD CONSTRAINT route_stops_direction_check CHECK (direction IN ('forward', 'backward'));
  END IF;
END $$;

-- ---------- route_points: which line/path kind ----------
ALTER TABLE route_points ADD COLUMN IF NOT EXISTS direction VARCHAR(10) NOT NULL DEFAULT 'forward';
ALTER TABLE route_points ADD COLUMN IF NOT EXISTS path_kind VARCHAR(20) NOT NULL DEFAULT 'forward';
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'route_points_path_kind_check') THEN
    ALTER TABLE route_points ADD CONSTRAINT route_points_path_kind_check CHECK (path_kind IN ('forward', 'backward', 'depot_out', 'depot_in'));
  END IF;
END $$;

-- ---------- rounds: trip type ----------
ALTER TABLE rounds ADD COLUMN IF NOT EXISTS trip_type VARCHAR(20) NOT NULL DEFAULT 'passenger';
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rounds_trip_type_check') THEN
    ALTER TABLE rounds ADD CONSTRAINT rounds_trip_type_check CHECK (trip_type IN ('passenger', 'depot_out', 'depot_in'));
  END IF;
END $$;

-- ---------- 10-minute same-direction gap only for passenger trips ----------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rounds_min_gap_per_direction') THEN
    ALTER TABLE rounds DROP CONSTRAINT rounds_min_gap_per_direction;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rounds_min_gap_passenger') THEN
    ALTER TABLE rounds ADD CONSTRAINT rounds_min_gap_passenger
      EXCLUDE USING gist (
        route_id WITH =,
        direction WITH =,
        round_start_gap(date_time_start) WITH &&
      ) WHERE (status <> 'cancelled' AND trip_type = 'passenger');
  END IF;
END $$;

COMMIT;
