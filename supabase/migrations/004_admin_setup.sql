-- ============================================================================
-- FLAMINGO AURA CAREER PORTAL — 004: INITIAL SUPER-ADMIN BOOTSTRAP
-- ============================================================================
-- DO NOT hardcode passwords or create public signup routes.
--
-- Step 1: Create the initial admin user in Supabase Dashboard:
--   Authentication -> Users -> "Add user" -> "Create new user"
--   Enter the administrator's real email and a strong password, and check "Auto Confirm User".
--
-- Step 2: Replace the email/name below and run this script ONCE in the
--   Supabase SQL Editor to grant super_admin access.
-- ============================================================================

INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
SELECT
  u.id,
  u.email,
  'HR Super Admin',
  'super_admin',
  true
FROM auth.users u
WHERE lower(u.email) = lower('admin@flamingoaura.com') -- <-- Replace with your created admin email
ON CONFLICT (id) DO UPDATE SET
  role = 'super_admin',
  is_active = true;
