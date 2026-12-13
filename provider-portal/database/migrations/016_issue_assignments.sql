-- ============================================================
-- 016_issue_assignments.sql
-- Lets providers assign citizen issues (city / home) to employees
-- for a scheduled time window, and check employee availability.
--   issues.provider_id         provider who took the issue (already exists)
--   employee_tasks.issue_id    links a task to the issue it works on
--   employee_tasks.start_at    scheduled start of the work
--   employee_tasks.end_at      scheduled end of the work
-- Only adds columns and indexes. Idempotent.
-- ============================================================

BEGIN;

ALTER TABLE employee_tasks ADD COLUMN IF NOT EXISTS issue_id INTEGER REFERENCES issues(issue_id) ON DELETE SET NULL;
ALTER TABLE employee_tasks ADD COLUMN IF NOT EXISTS start_at TIMESTAMPTZ;
ALTER TABLE employee_tasks ADD COLUMN IF NOT EXISTS end_at   TIMESTAMPTZ;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'employee_tasks_window_check') THEN
    ALTER TABLE employee_tasks ADD CONSTRAINT employee_tasks_window_check
      CHECK (start_at IS NULL OR end_at IS NULL OR end_at > start_at);
  END IF;
END $$;

-- One task per employee per issue
CREATE UNIQUE INDEX IF NOT EXISTS idx_employee_tasks_issue_employee
  ON employee_tasks(issue_id, employee_id) WHERE issue_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_employee_tasks_schedule
  ON employee_tasks(employee_id, start_at, end_at) WHERE start_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_issues_provider ON issues(provider_id, status);

COMMIT;
