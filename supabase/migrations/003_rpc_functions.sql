-- ============================================================================
-- FLAMINGO AURA CAREER PORTAL — 003: SERVER-SIDE RPC FUNCTIONS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Public Policy Reader (exposes only privacy policy text, never settings)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_public_privacy_policy()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT privacy_policy_text FROM public.portal_settings WHERE id = 1),
    'By submitting this application, you consent to Flamingoaura Private Limited processing your personal data and resume solely for recruitment.'
  );
$$;

REVOKE ALL ON FUNCTION public.get_public_privacy_policy() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_privacy_policy() TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. Public Candidate Application Submission (Transactional + Server Validation)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_job_application(
  p_job_id uuid,
  p_full_name text,
  p_email text,
  p_phone text,
  p_current_location text,
  p_educational_qualification text,
  p_experience_years text,
  p_technical_skills text,
  p_linkedin_url text DEFAULT NULL,
  p_portfolio_url text DEFAULT NULL,
  p_consent_given boolean DEFAULT false,
  p_custom_answers jsonb DEFAULT '[]'::jsonb,
  p_storage_path text DEFAULT NULL,
  p_original_filename text DEFAULT NULL,
  p_mime_type text DEFAULT NULL,
  p_file_size_bytes bigint DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_job public.jobs%ROWTYPE;
  v_clean_email text;
  v_candidate_id uuid;
  v_resume_id uuid;
  v_application_id uuid;
  v_reference_id text;
  v_recent_count integer;
  v_applied_at timestamptz;
BEGIN
  -- Consent check
  IF NOT COALESCE(p_consent_given, false) THEN
    RAISE EXCEPTION 'Privacy policy consent is required to submit an application.' USING ERRCODE = '22023';
  END IF;

  -- Field validation
  v_clean_email := lower(trim(COALESCE(p_email, '')));
  IF v_clean_email = '' OR v_clean_email !~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' THEN
    RAISE EXCEPTION 'A valid email address is required.' USING ERRCODE = '22023';
  END IF;

  IF char_length(trim(COALESCE(p_full_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Full name is required.' USING ERRCODE = '22023';
  END IF;

  IF char_length(trim(COALESCE(p_phone, ''))) < 6 THEN
    RAISE EXCEPTION 'A valid phone number is required.' USING ERRCODE = '22023';
  END IF;

  -- Resume server-side validation
  IF p_storage_path IS NULL OR trim(p_storage_path) = '' THEN
    RAISE EXCEPTION 'Resume PDF upload is required.' USING ERRCODE = '22023';
  END IF;

  IF p_storage_path NOT LIKE 'applications/%' OR lower(p_storage_path) NOT LIKE '%.pdf' THEN
    RAISE EXCEPTION 'Invalid resume storage path.' USING ERRCODE = '22023';
  END IF;

  IF COALESCE(p_mime_type, '') <> 'application/pdf' THEN
    RAISE EXCEPTION 'Only PDF resumes are accepted.' USING ERRCODE = '22023';
  END IF;

  IF COALESCE(p_file_size_bytes, 0) <= 0 OR p_file_size_bytes > 2097152 THEN
    RAISE EXCEPTION 'Resume PDF must be greater than 0 bytes and at most 2 MB.' USING ERRCODE = '22023';
  END IF;

  -- Job validation (published + portal + non-expired)
  SELECT * INTO v_job
  FROM public.jobs
  WHERE id = p_job_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'The selected job opening could not be found.' USING ERRCODE = 'P0002';
  END IF;

  IF v_job.status <> 'published' THEN
    RAISE EXCEPTION 'This job opening is no longer accepting applications.' USING ERRCODE = '42501';
  END IF;

  IF v_job.application_deadline IS NOT NULL AND v_job.application_deadline < CURRENT_DATE THEN
    RAISE EXCEPTION 'The application deadline for this role has passed.' USING ERRCODE = '42501';
  END IF;

  -- Lightweight rate limiting: max 5 submissions per email in 10 minutes
  SELECT count(*) INTO v_recent_count
  FROM public.applications a
  JOIN public.candidates c ON c.id = a.candidate_id
  WHERE c.email = v_clean_email
    AND a.applied_at > (now() - interval '10 minutes');

  IF v_recent_count >= 5 THEN
    RAISE EXCEPTION 'Too many applications submitted recently. Please wait a few minutes before applying again.' USING ERRCODE = '42501';
  END IF;

  -- Upsert candidate by normalized email without duplicating candidate profiles
  INSERT INTO public.candidates (
    full_name,
    email,
    phone,
    current_location,
    educational_qualification,
    experience_years,
    technical_skills,
    linkedin_url,
    portfolio_url,
    consent_given,
    consent_at
  )
  VALUES (
    trim(p_full_name),
    v_clean_email,
    trim(p_phone),
    trim(p_current_location),
    trim(p_educational_qualification),
    trim(p_experience_years),
    trim(p_technical_skills),
    NULLIF(trim(COALESCE(p_linkedin_url, '')), ''),
    NULLIF(trim(COALESCE(p_portfolio_url, '')), ''),
    true,
    now()
  )
  ON CONFLICT (email) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    current_location = EXCLUDED.current_location,
    educational_qualification = EXCLUDED.educational_qualification,
    experience_years = EXCLUDED.experience_years,
    technical_skills = EXCLUDED.technical_skills,
    linkedin_url = COALESCE(EXCLUDED.linkedin_url, public.candidates.linkedin_url),
    portfolio_url = COALESCE(EXCLUDED.portfolio_url, public.candidates.portfolio_url),
    consent_given = true,
    consent_at = COALESCE(public.candidates.consent_at, now())
  RETURNING id INTO v_candidate_id;

  -- Duplicate application guard for this specific job
  IF EXISTS (
    SELECT 1 FROM public.applications
    WHERE job_id = p_job_id AND candidate_id = v_candidate_id
  ) THEN
    RAISE EXCEPTION 'You have already submitted an application for this position.' USING ERRCODE = '23505';
  END IF;

  -- Record resume metadata
  INSERT INTO public.resume_metadata (
    candidate_id,
    storage_bucket,
    storage_path,
    original_filename,
    mime_type,
    file_size_bytes
  )
  VALUES (
    v_candidate_id,
    'resumes',
    trim(p_storage_path),
    COALESCE(NULLIF(trim(p_original_filename), ''), 'resume.pdf'),
    'application/pdf',
    p_file_size_bytes
  )
  RETURNING id INTO v_resume_id;

  -- Create application
  INSERT INTO public.applications (
    job_id,
    candidate_id,
    resume_id,
    status,
    custom_answers
  )
  VALUES (
    p_job_id,
    v_candidate_id,
    v_resume_id,
    'Applied',
    COALESCE(p_custom_answers, '[]'::jsonb)
  )
  RETURNING id, reference_id, applied_at
  INTO v_application_id, v_reference_id, v_applied_at;

  -- Link resume_metadata back to application
  UPDATE public.resume_metadata
  SET application_id = v_application_id
  WHERE id = v_resume_id;

  -- Initial status history entry
  INSERT INTO public.application_status_history (
    application_id,
    old_status,
    new_status,
    change_reason
  )
  VALUES (
    v_application_id,
    NULL,
    'Applied',
    'Candidate submitted application via Career Portal'
  );

  RETURN jsonb_build_object(
    'application_id', v_application_id,
    'reference_id', v_reference_id,
    'applied_at', v_applied_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_job_application(
  uuid, text, text, text, text, text, text, text, text, text, boolean, jsonb, text, text, text, bigint
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_job_application(
  uuid, text, text, text, text, text, text, text, text, text, boolean, jsonb, text, text, text, bigint
) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. Admin Dashboard Live Metrics
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_stats()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_limit_mb integer;
  v_warning_pct integer;
  v_active_jobs bigint;
  v_published_jobs bigint;
  v_draft_jobs bigint;
  v_closed_jobs bigint;
  v_total_apps bigint;
  v_total_candidates bigint;
  v_under_review bigint;
  v_shortlisted bigint;
  v_interview bigint;
  v_selected bigint;
  v_rejected bigint;
  v_withdrawn bigint;
  v_resumes_count bigint;
  v_storage_bytes bigint;
  v_avg_resume_bytes numeric;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Active admin privileges required.' USING ERRCODE = '42501';
  END IF;

  SELECT storage_limit_mb, warning_threshold_pct
  INTO v_limit_mb, v_warning_pct
  FROM public.portal_settings WHERE id = 1;

  v_limit_mb := COALESCE(v_limit_mb, 500);
  v_warning_pct := COALESCE(v_warning_pct, 80);

  SELECT
    count(*) FILTER (WHERE status = 'published' AND (application_deadline IS NULL OR application_deadline >= CURRENT_DATE)),
    count(*) FILTER (WHERE status = 'published'),
    count(*) FILTER (WHERE status = 'draft'),
    count(*) FILTER (WHERE status = 'closed')
  INTO v_active_jobs, v_published_jobs, v_draft_jobs, v_closed_jobs
  FROM public.jobs;

  SELECT
    count(*),
    count(*) FILTER (WHERE status = 'Under Review'),
    count(*) FILTER (WHERE status = 'Shortlisted'),
    count(*) FILTER (WHERE status = 'Interview Scheduled'),
    count(*) FILTER (WHERE status = 'Selected'),
    count(*) FILTER (WHERE status = 'Rejected'),
    count(*) FILTER (WHERE status = 'Withdrawn')
  INTO v_total_apps, v_under_review, v_shortlisted, v_interview, v_selected, v_rejected, v_withdrawn
  FROM public.applications;

  SELECT count(*) INTO v_total_candidates FROM public.candidates;

  SELECT
    count(*),
    COALESCE(sum(file_size_bytes), 0),
    COALESCE(avg(file_size_bytes), 0)
  INTO v_resumes_count, v_storage_bytes, v_avg_resume_bytes
  FROM public.resume_metadata
  WHERE is_deleted = false;

  RETURN jsonb_build_object(
    'total_active_jobs', COALESCE(v_active_jobs, 0),
    'total_published_jobs', COALESCE(v_published_jobs, 0),
    'total_draft_jobs', COALESCE(v_draft_jobs, 0),
    'total_closed_jobs', COALESCE(v_closed_jobs, 0),
    'total_applications', COALESCE(v_total_apps, 0),
    'total_candidates', COALESCE(v_total_candidates, 0),
    'under_review_count', COALESCE(v_under_review, 0),
    'shortlisted_count', COALESCE(v_shortlisted, 0),
    'interview_count', COALESCE(v_interview, 0),
    'selected_count', COALESCE(v_selected, 0),
    'rejected_count', COALESCE(v_rejected, 0),
    'withdrawn_count', COALESCE(v_withdrawn, 0),
    'stored_resumes_count', COALESCE(v_resumes_count, 0),
    'storage_used_bytes', COALESCE(v_storage_bytes, 0),
    'avg_resume_bytes', COALESCE(round(v_avg_resume_bytes), 0),
    'storage_limit_bytes', (v_limit_mb::bigint * 1024 * 1024),
    'warning_threshold_pct', v_warning_pct
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_admin_dashboard_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_stats() TO authenticated;

-- ----------------------------------------------------------------------------
-- 4. Admin Update Application Status (with history + audit log)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_update_application_status(
  p_application_id uuid,
  p_new_status text,
  p_reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin public.admin_profiles%ROWTYPE;
  v_old_status text;
  v_ref_id text;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Active admin privileges required.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_admin FROM public.admin_profiles WHERE id = auth.uid();

  SELECT status, reference_id INTO v_old_status, v_ref_id
  FROM public.applications
  WHERE id = p_application_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found.' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.applications
  SET status = p_new_status
  WHERE id = p_application_id;

  INSERT INTO public.application_status_history (
    application_id,
    old_status,
    new_status,
    changed_by,
    change_reason
  )
  VALUES (
    p_application_id,
    v_old_status,
    p_new_status,
    v_admin.id,
    NULLIF(trim(COALESCE(p_reason, '')), '')
  );

  INSERT INTO public.audit_logs (
    actor_id,
    actor_email,
    action,
    entity_type,
    entity_id,
    details
  )
  VALUES (
    v_admin.id,
    v_admin.email,
    'APPLICATION_STATUS_UPDATED',
    'application',
    p_application_id::text,
    jsonb_build_object(
      'reference_id', v_ref_id,
      'old_status', v_old_status,
      'new_status', p_new_status,
      'reason', p_reason
    )
  );

  RETURN jsonb_build_object('success', true, 'old_status', v_old_status, 'new_status', p_new_status);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_application_status(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_update_application_status(uuid, text, text) TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. Admin Mark Resume Metadata Deleted (Called ONLY AFTER Storage removal succeeds)
-- Preserves candidate & application history, blocks Selected candidates
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_finalize_resume_deletion(
  p_resume_ids uuid[],
  p_reason text DEFAULT 'Administrator storage cleanup'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin public.admin_profiles%ROWTYPE;
  v_selected_count integer;
  v_updated_count integer;
BEGIN
  IF NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Active admin privileges required.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_admin FROM public.admin_profiles WHERE id = auth.uid();

  -- Safety guard: never delete resumes of Selected candidates
  SELECT count(*) INTO v_selected_count
  FROM public.resume_metadata rm
  JOIN public.applications a ON a.id = rm.application_id
  WHERE rm.id = ANY(p_resume_ids)
    AND a.status = 'Selected';

  IF v_selected_count > 0 THEN
    RAISE EXCEPTION 'Cannot delete resumes belonging to Selected candidates.' USING ERRCODE = '42501';
  END IF;

  -- Clear FK reference on applications so no orphaned storage/resume reference remains
  UPDATE public.applications
  SET resume_id = NULL
  WHERE resume_id = ANY(p_resume_ids);

  UPDATE public.resume_metadata
  SET
    is_deleted = true,
    deleted_at = now(),
    deleted_by = v_admin.id,
    deletion_reason = COALESCE(NULLIF(trim(p_reason), ''), 'Administrator deletion')
  WHERE id = ANY(p_resume_ids)
    AND is_deleted = false;

  GET DIAGNOSTICS v_updated_count = ROW_COUNT;

  INSERT INTO public.audit_logs (
    actor_id,
    actor_email,
    action,
    entity_type,
    entity_id,
    details
  )
  VALUES (
    v_admin.id,
    v_admin.email,
    'RESUMES_DELETED',
    'resume_metadata',
    array_to_string(p_resume_ids, ','),
    jsonb_build_object(
      'deleted_count', v_updated_count,
      'reason', p_reason
    )
  );

  RETURN jsonb_build_object('deleted_count', v_updated_count);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_finalize_resume_deletion(uuid[], text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_finalize_resume_deletion(uuid[], text) TO authenticated;
