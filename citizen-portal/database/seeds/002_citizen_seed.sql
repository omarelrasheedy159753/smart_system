-- ============================================================
-- CITIZEN PORTAL — Seed Data (Test Data)
-- ============================================================

-- Sample citizen (password: Citizen@1234 — bcrypt hashed)
INSERT INTO citizens (full_name, email, password_hash, unit_number)
VALUES (
    'Sarah Johnson',
    'sarah.johnson@example.com',
    '$2b$12$placeholder_hash_replace_with_real',
    'APT-12B'
) ON CONFLICT (email) DO NOTHING;

-- Sample transportation routes
INSERT INTO transportation_routes (route_name, route_number, start_point, end_point, is_active)
VALUES
    ('City Center Express', 'R-01', 'Central Station', 'West Terminal',   TRUE),
    ('North Line',          'R-02', 'North Park',      'Central Station', TRUE),
    ('Airport Shuttle',     'R-03', 'Central Station', 'Airport',         TRUE)
ON CONFLICT (route_number) DO NOTHING;

-- Sample stops for Route R-01
INSERT INTO transportation_stops (route_id, stop_name, stop_order, arrival_time)
SELECT r.route_id, s.stop_name, s.stop_order, s.arrival_time::TIME
FROM transportation_routes r,
(VALUES
    ('Central Station', 1, '08:00'),
    ('City Hall',       2, '08:15'),
    ('Market Square',   3, '08:25'),
    ('River Bridge',    4, '08:35'),
    ('West Terminal',   5, '08:50')
) AS s(stop_name, stop_order, arrival_time)
WHERE r.route_number = 'R-01'
ON CONFLICT DO NOTHING;
