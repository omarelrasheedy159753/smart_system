-- 018_loop_departures_1_minute_gap.sql
-- Station-loop routes now run continuously: each bus rests a few minutes at the
-- station and leaves again, with the buses staggered (e.g. 4 minutes apart).
-- The old rule kept passenger trips on the same route/direction 10 minutes apart;
-- it now only stops two buses from leaving in the same minute.
-- (Out-and-back routes still use a frequency of at least 10 minutes, checked by the API.)
BEGIN;

ALTER TABLE rounds DROP CONSTRAINT IF EXISTS rounds_min_gap_passenger;

CREATE OR REPLACE FUNCTION round_start_gap(start_at TIMESTAMPTZ)
RETURNS TSTZRANGE
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$ SELECT tstzrange(start_at, start_at + interval '1 minute') $$;

ALTER TABLE rounds ADD CONSTRAINT rounds_min_gap_passenger
  EXCLUDE USING gist (
    route_id WITH =,
    direction WITH =,
    round_start_gap(date_time_start) WITH &&
  ) WHERE (status <> 'cancelled' AND trip_type = 'passenger');

COMMIT;
