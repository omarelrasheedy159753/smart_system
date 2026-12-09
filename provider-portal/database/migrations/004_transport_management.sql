-- ============================================================
-- 004_transport_management.sql
-- Lets providers manage their own buses, routes and trips (rounds),
-- and keeps the timetable safe:
--   * a bus can never be on two trips at the same time
--   * trips on the same route start at least 10 minutes apart
-- Only adds columns and rules; nothing is deleted.
-- Safe to run more than once.
-- ============================================================

BEGIN;

-- ---------- routes: owner + active flag ----------
ALTER TABLE routes ADD COLUMN IF NOT EXISTS provider_id INTEGER REFERENCES providers(provider_id);
ALTER TABLE routes ADD COLUMN IF NOT EXISTS is_active   BOOLEAN NOT NULL DEFAULT TRUE;
CREATE INDEX IF NOT EXISTS idx_routes_provider ON routes(provider_id);

-- The existing routes belong to SmartTech Services (the transport provider)
UPDATE routes
SET provider_id = (SELECT provider_id FROM providers WHERE email = 'smarttech@example.com')
WHERE provider_id IS NULL;

-- ---------- buses: seats + allowed statuses ----------
ALTER TABLE buses ADD COLUMN IF NOT EXISTS capacity INTEGER;
ALTER TABLE buses ALTER COLUMN live_location SET DEFAULT 'Depot';
CREATE INDEX IF NOT EXISTS idx_buses_provider ON buses(provider_id);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'buses_capacity_check') THEN
    ALTER TABLE buses ADD CONSTRAINT buses_capacity_check CHECK (capacity IS NULL OR capacity BETWEEN 1 AND 200);
  END IF;
  -- On route / Delayed come from the bus's trips; the bus itself is
  -- available, in maintenance, or retired
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'buses_status_check') THEN
    ALTER TABLE buses ADD CONSTRAINT buses_status_check CHECK (status IN ('available', 'maintenance', 'retired'));
  END IF;
END $$;

-- ---------- rounds (trips): statuses + no overlaps ----------
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- The first 10 minutes after a trip starts. Adding minutes never depends on
-- the time zone, so this is safe to mark IMMUTABLE (needed by the rule below).
CREATE OR REPLACE FUNCTION round_start_gap(start_at TIMESTAMPTZ)
RETURNS TSTZRANGE
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$ SELECT tstzrange(start_at, start_at + interval '10 minutes') $$;

CREATE INDEX IF NOT EXISTS idx_rounds_bus   ON rounds(bus_id);
CREATE INDEX IF NOT EXISTS idx_rounds_route ON rounds(route_id);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rounds_status_check') THEN
    ALTER TABLE rounds ADD CONSTRAINT rounds_status_check
      CHECK (status IN ('scheduled', 'delayed', 'completed', 'cancelled'));
  END IF;

  -- The same bus cannot be on two trips at the same time
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'rounds_bus_no_overlap') THEN
    ALTER TABLE rounds ADD CONSTRAINT rounds_bus_no_overlap
      EXCLUDE USING gist (
        bus_id WITH =,
        tstzrange(date_time_start, date_time_end) WITH &&
      ) WHERE (status <> 'cancelled');
  END IF;

  -- Trips on the same route start at least 10 minutes apart
  -- (005_route_schedules.sql later refines this to "per direction")
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname IN ('rounds_min_gap_per_route', 'rounds_min_gap_per_direction')) THEN
    ALTER TABLE rounds ADD CONSTRAINT rounds_min_gap_per_route
      EXCLUDE USING gist (
        route_id WITH =,
        round_start_gap(date_time_start) WITH &&
      ) WHERE (status <> 'cancelled');
  END IF;
END $$;

COMMIT;
