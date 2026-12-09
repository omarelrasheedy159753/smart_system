-- ============================================================
-- 004_services_seed.sql
-- Example services for the two test providers.
-- Run after migrations/003_services_details.sql.
-- Safe to run more than once (skips services that already exist).
-- ============================================================

INSERT INTO services
  (provider_id, service_name, description, category, service_area,
   price, price_unit, available_days, operating_hours, is_active)
SELECT p.provider_id, s.service_name, s.description, s.category, s.service_area,
       s.price, s.price_unit, s.available_days, s.operating_hours, s.is_active
FROM providers p
JOIN (VALUES
  ('clearflow@example.com', 'Emergency leak repair',
   'Fast response for burst pipes and serious leaks in homes and small shops.',
   'Home maintenance', 'Cairo', 40.00, 'visit', 'Daily', '00:00–23:59', TRUE),
  ('clearflow@example.com', 'Water heater installation',
   'Supply and install electric or gas water heaters, including safety checks.',
   'Home maintenance', 'Cairo & Giza', 25.00, 'hour', 'Monday – Saturday', '08:00–20:00', TRUE),
  ('clearflow@example.com', 'Drain cleaning',
   'Clear blocked kitchen, bathroom and floor drains with professional tools.',
   'Home maintenance', 'Cairo', 15.00, 'visit', 'Monday – Friday', '09:00–17:00', FALSE),
  ('brighthome@example.com', 'Deep home cleaning',
   'Full apartment cleaning including kitchen, bathrooms, windows and floors.',
   'Cleaning', 'Cairo', 12.00, 'hour', 'Daily', '08:00–22:00', TRUE),
  ('brighthome@example.com', 'Office cleaning',
   'Regular cleaning for offices and shared workspaces, after working hours.',
   'Cleaning', 'Downtown Cairo', 10.00, 'hour', 'Monday – Friday', '18:00–23:00', TRUE)
) AS s(email, service_name, description, category, service_area,
       price, price_unit, available_days, operating_hours, is_active)
  ON s.email = p.email
WHERE NOT EXISTS (
  SELECT 1 FROM services x
  WHERE x.provider_id = p.provider_id AND x.service_name = s.service_name
);
