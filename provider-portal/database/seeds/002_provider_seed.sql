-- ============================================================
-- PROVIDER PORTAL — Seed Data
-- ============================================================

INSERT INTO service_providers (company_name, email, password_hash, phone, address, service_category, is_verified)
VALUES (
    'Brookfield Utilities Co.',
    'info@brookfieldutilities.com',
    '$2b$12$placeholder_hash_replace_with_real',
    '+1-555-0100',
    '100 Industrial Parkway, Riverton',
    'Utilities',
    TRUE
) ON CONFLICT (email) DO NOTHING;

INSERT INTO services (service_name, description, category, price, duration_minutes, is_active)
VALUES
    ('Water Supply Inspection', 'Inspect and test municipal water connection', 'Utilities', 0.00, 60, TRUE),
    ('Electrical Safety Check', 'Certified electrical safety inspection', 'Utilities', 25.00, 90, TRUE),
    ('Waste Collection Setup',  'Schedule recurring residential waste pickup', 'Waste', 0.00, 30, TRUE),
    ('Facility Room Booking',   'Reserve a community room for public events', 'Recreation', 15.00, 120, TRUE)
ON CONFLICT DO NOTHING;
