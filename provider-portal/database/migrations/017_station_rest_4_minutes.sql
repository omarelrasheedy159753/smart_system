-- 017_station_rest_4_minutes.sql — buses rest 4 minutes at the station between loops (was 10).
-- Future trips must be rebuilt afterwards: npm --prefix citizen-portal/backend run db:migrate:station-rest
ALTER TABLE routes ALTER COLUMN rest_minutes SET DEFAULT 4;
UPDATE routes SET rest_minutes = 4 WHERE rest_minutes <> 4;
