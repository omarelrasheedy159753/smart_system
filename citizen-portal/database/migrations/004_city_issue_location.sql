-- ============================================================
-- 004_city_issue_location.sql
-- Lets a citizen's report store a title and the exact map pin.
-- Columns are nullable so other portals that insert issues keep working.
-- Safe to run more than once.
-- ============================================================

BEGIN;

ALTER TABLE city_issues ADD COLUMN IF NOT EXISTS title     VARCHAR(300);
ALTER TABLE city_issues ADD COLUMN IF NOT EXISTS latitude  DOUBLE PRECISION;
ALTER TABLE city_issues ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'city_issues_latitude_check') THEN
    ALTER TABLE city_issues
      ADD CONSTRAINT city_issues_latitude_check CHECK (latitude BETWEEN -90 AND 90);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'city_issues_longitude_check') THEN
    ALTER TABLE city_issues
      ADD CONSTRAINT city_issues_longitude_check CHECK (longitude BETWEEN -180 AND 180);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_city_issues_citizen ON city_issues(citizen_id);

COMMIT;
