BEGIN;
ALTER TABLE employee_tasks ADD COLUMN IF NOT EXISTS booking_id INTEGER REFERENCES service_bookings(booking_id);
ALTER TABLE employee_tasks ADD COLUMN IF NOT EXISTS employee_note TEXT NOT NULL DEFAULT '';
ALTER TABLE employee_tasks DROP CONSTRAINT IF EXISTS employee_tasks_status_check;
ALTER TABLE employee_tasks ADD CONSTRAINT employee_tasks_status_check
  CHECK (status IN ('todo', 'in_progress', 'in_review', 'completed', 'cancelled'));
CREATE UNIQUE INDEX IF NOT EXISTS idx_employee_tasks_booking ON employee_tasks(booking_id) WHERE booking_id IS NOT NULL;
COMMIT;
