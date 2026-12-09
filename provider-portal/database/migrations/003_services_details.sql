-- ============================================================
-- 003_services_details.sql
-- Extra service details used by the provider portal
-- (Offered services / Add service / Edit service).
-- Only adds columns; nothing existing is changed or removed.
-- Safe to run more than once.
-- ============================================================

BEGIN;

ALTER TABLE services ADD COLUMN IF NOT EXISTS category        VARCHAR(100);
ALTER TABLE services ADD COLUMN IF NOT EXISTS service_area    VARCHAR(150);
ALTER TABLE services ADD COLUMN IF NOT EXISTS price_unit      VARCHAR(20)  NOT NULL DEFAULT 'trip';
ALTER TABLE services ADD COLUMN IF NOT EXISTS available_days  VARCHAR(50);
ALTER TABLE services ADD COLUMN IF NOT EXISTS operating_hours VARCHAR(50);
ALTER TABLE services ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW();
ALTER TABLE services ADD COLUMN IF NOT EXISTS updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'services_price_unit_check' AND conrelid = 'services'::regclass
  ) THEN
    ALTER TABLE services
      ADD CONSTRAINT services_price_unit_check
      CHECK (price_unit IN ('trip', 'hour', 'seat', 'visit'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_provider_services_provider ON provider_services(provider_id);
CREATE INDEX IF NOT EXISTS idx_provider_services_status   ON provider_services(status);

COMMIT;
