-- ============================================================================
-- FLAMINGO AURA CAREER PORTAL — 002: ROW LEVEL SECURITY & PRIVATE STORAGE
-- ============================================================================

-- Helper: Verify caller is an authenticated, active administrator
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_active_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_admin() TO anon, authenticated;

-- Enable RLS on all tables
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_records ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- admin_profiles policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin can read own profile" ON public.admin_profiles;
CREATE POLICY "Admin can read own profile"
  ON public.admin_profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_active_admin());

DROP POLICY IF EXISTS "Super admin manages profiles" ON public.admin_profiles;
CREATE POLICY "Super admin manages profiles"
  ON public.admin_profiles
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.id = auth.uid() AND ap.is_active = true AND ap.role = 'super_admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_profiles ap
      WHERE ap.id = auth.uid() AND ap.is_active = true AND ap.role = 'super_admin'
    )
  );

-- ----------------------------------------------------------------------------
-- jobs policies
-- Public can read ONLY published jobs; admins have full access
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published jobs" ON public.jobs;
CREATE POLICY "Public can view published jobs"
  ON public.jobs
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS "Admins manage all jobs" ON public.jobs;
CREATE POLICY "Admins manage all jobs"
  ON public.jobs
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- ----------------------------------------------------------------------------
-- job_questions policies
-- Public can read questions ONLY for published jobs; admins have full access
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view questions for published jobs" ON public.job_questions;
CREATE POLICY "Public can view questions for published jobs"
  ON public.job_questions
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.jobs j
      WHERE j.id = job_id AND j.status = 'published'
    )
  );

DROP POLICY IF EXISTS "Admins manage job questions" ON public.job_questions;
CREATE POLICY "Admins manage job questions"
  ON public.job_questions
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- ----------------------------------------------------------------------------
-- Sensitive HR Tables: Admin-only direct access (public writes go via RPC)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins full access candidates" ON public.candidates;
CREATE POLICY "Admins full access candidates"
  ON public.candidates
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Admins full access resume_metadata" ON public.resume_metadata;
CREATE POLICY "Admins full access resume_metadata"
  ON public.resume_metadata
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Admins full access applications" ON public.applications;
CREATE POLICY "Admins full access applications"
  ON public.applications
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Admins full access status_history" ON public.application_status_history;
CREATE POLICY "Admins full access status_history"
  ON public.application_status_history
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Admins full access application_notes" ON public.application_notes;
CREATE POLICY "Admins full access application_notes"
  ON public.application_notes
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Admins full access audit_logs" ON public.audit_logs;
CREATE POLICY "Admins full access audit_logs"
  ON public.audit_logs
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Admins manage portal_settings" ON public.portal_settings;
CREATE POLICY "Admins manage portal_settings"
  ON public.portal_settings
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Admins manage backup_records" ON public.backup_records;
CREATE POLICY "Admins manage backup_records"
  ON public.backup_records
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- ----------------------------------------------------------------------------
-- PRIVATE SUPABASE STORAGE BUCKET FOR RESUMES (PDF ONLY, MAX 2 MB)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'resumes',
  'resumes',
  false,
  2097152,
  ARRAY['application/pdf']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['application/pdf']::text[];

-- Public applicants can ONLY upload PDFs into applications/<job_id>/...
-- They CANNOT list, select, update, or delete any object in the bucket.
DROP POLICY IF EXISTS "Public can upload PDF resumes to applications path" ON storage.objects;
CREATE POLICY "Public can upload PDF resumes to applications path"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = 'applications'
    AND lower(storage.extension(name)) = 'pdf'
  );

-- Only active admins can view, generate signed URLs, or delete stored resumes
DROP POLICY IF EXISTS "Admins can view stored resumes" ON storage.objects;
CREATE POLICY "Admins can view stored resumes"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND public.is_active_admin()
  );

DROP POLICY IF EXISTS "Admins can delete stored resumes" ON storage.objects;
CREATE POLICY "Admins can delete stored resumes"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND public.is_active_admin()
  );
