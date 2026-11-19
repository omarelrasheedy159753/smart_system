-- ============================================================
-- ADMIN PORTAL — Seed Data
-- ============================================================

INSERT INTO admins (full_name, email, password_hash, role_level)
VALUES (
    'Alex Morgan',
    'alex.morgan@brookfield.gov',
    '$2b$12$placeholder_hash_replace_with_real',
    'super_admin'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO system_announcements (title, body, audience, is_active)
VALUES (
    'Scheduled Transit System Maintenance',
    'The bus transit tracking service will undergo regular maintenance on Sunday from 2 AM to 4 AM.',
    'all',
    TRUE
) ON CONFLICT DO NOTHING;
