-- Booking requests use the existing provider_services -> service_slots ->
-- service_bookings relationships. Preserve all existing appointments.
BEGIN;

ALTER TABLE service_bookings ADD COLUMN IF NOT EXISTS notes TEXT NOT NULL DEFAULT '';
ALTER TABLE service_bookings ADD COLUMN IF NOT EXISTS quoted_price NUMERIC(10,2);
ALTER TABLE service_bookings ADD COLUMN IF NOT EXISTS quoted_price_unit VARCHAR(20);
ALTER TABLE service_bookings ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE service_bookings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_service_bookings_citizen ON service_bookings(citizen_id);
CREATE INDEX IF NOT EXISTS idx_service_bookings_slot ON service_bookings(slot_id);
CREATE INDEX IF NOT EXISTS idx_service_slots_offering ON service_slots(provider_service_id);

COMMIT;
