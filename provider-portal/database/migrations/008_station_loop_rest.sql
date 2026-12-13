-- ============================================================
-- 008_station_loop_rest.sql
-- Buses on a route with a station (depot) now loop:
--   station -> first stop -> last stop -> station, rest, repeat.
-- The rest at the station is 10 minutes by default (was 15).
-- Idempotent.
-- ============================================================

BEGIN;

ALTER TABLE routes ALTER COLUMN rest_minutes SET DEFAULT 10;

-- Routes still on the old default move to the new 10-minute rest
UPDATE routes SET rest_minutes = 10 WHERE rest_minutes = 15;

COMMIT;
