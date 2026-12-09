-- ============================================================
-- 003_provider_test_logins.sql
-- Test logins for the provider portal (local development only).
--
--   clearflow@example.com   /  Provider@123
--   brighthome@example.com  /  Provider@123
--
-- The password is stored as a bcrypt hash (12 rounds), the same way
-- citizen passwords are stored. Only providers WITHOUT a password are
-- updated, so a real password is never overwritten.
-- Safe to run more than once.
-- ============================================================

UPDATE providers
SET password_hash = '$2b$12$e/5BB0dYUcfiTm.he0QNLuVAMLdnutiIXAEdAkQAGVIF7EZjJa27q'
WHERE email IN ('clearflow@example.com', 'brighthome@example.com')
  AND (password_hash IS NULL OR password_hash = '');
