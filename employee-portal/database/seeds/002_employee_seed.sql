-- ============================================================
-- EMPLOYEE PORTAL — Seed Data
-- ============================================================

INSERT INTO employees (full_name, email, password_hash, department, job_title, employee_code, manager_name)
VALUES (
    'Jordan Lee',
    'jordan.lee@company.com',
    '$2b$12$placeholder_hash_replace_with_real',
    'Product & Design',
    'Product designer',
    'EMP-0248',
    'Alex Morgan'
) ON CONFLICT (email) DO NOTHING;

-- Sample tasks for Jordan Lee
INSERT INTO tasks (title, description, category, assigned_to, priority, status, deadline)
SELECT 
    t.title, t.description, t.category, e.employee_id, t.priority, t.status, t.deadline::DATE
FROM employees e,
(VALUES
    ('Review onboarding flow', 'Review the first-time user journey and identify opportunities to make onboarding clearer.', 'Product design', 'high', 'in_progress', '2026-11-12'),
    ('Prepare sprint handoff', 'Prepare delivery specs and handoff notes for the engineering team.', 'Delivery', 'high', 'assigned', '2026-11-12'),
    ('Update design system', 'Audit tokens and update spacing and elevation variables.', 'Design', 'medium', 'in_progress', '2026-11-13'),
    ('Audit notification settings', 'Review notification defaults and sound preferences.', 'Research', 'medium', 'assigned', '2026-11-16')
) AS t(title, description, category, priority, status, deadline)
WHERE e.email = 'jordan.lee@company.com'
ON CONFLICT DO NOTHING;
