-- Employee directory details. Existing employee accounts and work links remain.
BEGIN;

ALTER TABLE employees ADD COLUMN IF NOT EXISTS phone VARCHAR(30);
ALTER TABLE employees ADD COLUMN IF NOT EXISTS team VARCHAR(100);
ALTER TABLE employees ADD COLUMN IF NOT EXISTS assignment VARCHAR(200);
ALTER TABLE employees ADD COLUMN IF NOT EXISTS duty_status VARCHAR(20) NOT NULL DEFAULT 'off_duty';
ALTER TABLE employees ADD COLUMN IF NOT EXISTS joined_at DATE;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE employees ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE employees ADD COLUMN IF NOT EXISTS removed_at TIMESTAMPTZ;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'employees_duty_status_check' AND conrelid = 'employees'::regclass) THEN
    ALTER TABLE employees ADD CONSTRAINT employees_duty_status_check
      CHECK (duty_status IN ('on_duty', 'off_duty', 'on_leave'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_employees_provider ON employees(provider_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_employees_email_lower ON employees(LOWER(email));

COMMIT;
