-- ============================================================
-- 005_admin_test_login.sql
-- Test login for the admin portal (local development only).
--
--   support@brookfield.gov  /  Admin@123
--
-- Stored as a bcrypt hash (12 rounds). Only an admin WITHOUT a
-- password is updated, so a real password is never overwritten.
-- Safe to run more than once.
-- ============================================================

UPDATE admins
SET password_hash = '$2b$12$sHnYgKThU332308M383xuOSb6WZiHX/ykGXYdrY44.WhZaMjCvVeu'
WHERE email = 'support@brookfield.gov'
  AND (password_hash IS NULL OR password_hash = '');
