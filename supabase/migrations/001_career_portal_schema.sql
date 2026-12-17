-- ============================================================================
-- FLAMINGO AURA CAREER PORTAL — 001: DATABASE SCHEMA, CONSTRAINTS & INDEXES
-- Safe to run idempotently on Supabase PostgreSQL 15+ / 17+
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared Trigger Functions
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.cp_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.cp_normalize_candidate_email()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.email := lower(trim(NEW.email));
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. admin_profiles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL DEFAULT 'Administrator',
  role text NOT NULL DEFAULT 'hr_admin'
    CHECK (role IN ('super_admin', 'hr_admin', 'recruiter')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_admin_profiles_updated_at ON public.admin_profiles;
CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.cp_set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. jobs
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.cp_job_code_seq START WITH 1001 INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_code text NOT NULL UNIQUE
    DEFAULT ('FA-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.cp_job_code_seq')::text, 4, '0')),
  title text NOT NULL CHECK (char_length(trim(title)) >= 2),
  department text NOT NULL CHECK (char_length(trim(department)) >= 2),
  category text NOT NULL DEFAULT 'Engineering',
  employment_type text NOT NULL
    CHECK (employment_type IN ('Full-Time', 'Part-Time', 'Contract', 'Internship')),
  work_location text NOT NULL CHECK (char_length(trim(work_location)) >= 2),
  work_mode text NOT NULL
    CHECK (work_mode IN ('Remote', 'Hybrid', 'On-site')),
  vacancies integer NOT NULL DEFAULT 1 CHECK (vacancies >= 1 AND vacancies <= 500),
  experience_required text NOT NULL,
  experience_min_years numeric(4,1) NOT NULL DEFAULT 0 CHECK (experience_min_years >= 0),
  experience_max_years numeric(4,1),
  education_qualification text NOT NULL,
  salary_range text,
  about_role text NOT NULL CHECK (char_length(trim(about_role)) >= 10),
  responsibilities jsonb NOT NULL DEFAULT '[]'::jsonb,
  required_skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  preferred_skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  qualifications jsonb NOT NULL DEFAULT '[]'::jsonb,
  benefits jsonb NOT NULL DEFAULT '[]'::jsonb,
  additional_info text,
  application_deadline date,
  application_method text NOT NULL DEFAULT 'portal'
    CHECK (application_method IN ('portal', 'email', 'external')),
  application_email text,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'unpublished', 'closed')),
  published_at timestamptz,
  closed_at timestamptz,
  created_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_jobs_updated_at ON public.jobs;
CREATE TRIGGER trg_jobs_updated_at
  BEFORE UPDATE ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION public.cp_set_updated_at();

CREATE INDEX IF NOT EXISTS idx_jobs_public_listing
  ON public.jobs (status, published_at DESC, application_deadline);
CREATE INDEX IF NOT EXISTS idx_jobs_department ON public.jobs (department);
CREATE INDEX IF NOT EXISTS idx_jobs_location ON public.jobs (work_location);
CREATE INDEX IF NOT EXISTS idx_jobs_employment_type ON public.jobs (employment_type);
CREATE INDEX IF NOT EXISTS idx_jobs_experience_min ON public.jobs (experience_min_years);

-- ----------------------------------------------------------------------------
-- 3. job_questions (Custom HR questions per job)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.job_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  question_text text NOT NULL CHECK (char_length(trim(question_text)) >= 2),
  question_type text NOT NULL DEFAULT 'short_text'
    CHECK (question_type IN ('short_text', 'long_text', 'yes_no', 'select', 'number')),
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_required boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_job_questions_job_id
  ON public.job_questions (job_id, sort_order);

-- ----------------------------------------------------------------------------
-- 4. candidates (Deduplicated by normalized email)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.candidates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  email text NOT NULL UNIQUE CHECK (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  phone text NOT NULL CHECK (char_length(trim(phone)) >= 6),
  current_location text NOT NULL,
  educational_qualification text NOT NULL,
  experience_years text NOT NULL,
  technical_skills text NOT NULL,
  linkedin_url text,
  portfolio_url text,
  consent_given boolean NOT NULL DEFAULT false,
  consent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_candidates_normalize_email ON public.candidates;
CREATE TRIGGER trg_candidates_normalize_email
  BEFORE INSERT OR UPDATE OF email ON public.candidates
  FOR EACH ROW EXECUTE FUNCTION public.cp_normalize_candidate_email();

DROP TRIGGER IF EXISTS trg_candidates_updated_at ON public.candidates;
CREATE TRIGGER trg_candidates_updated_at
  BEFORE UPDATE ON public.candidates
  FOR EACH ROW EXECUTE FUNCTION public.cp_set_updated_at();

CREATE INDEX IF NOT EXISTS idx_candidates_created_at ON public.candidates (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_candidates_full_name ON public.candidates (full_name);

-- ----------------------------------------------------------------------------
-- 5. resume_metadata (Metadata & paths only; PDFs live in private Storage)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.resume_metadata (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
  application_id uuid,
  storage_bucket text NOT NULL DEFAULT 'resumes',
  storage_path text NOT NULL UNIQUE,
  original_filename text NOT NULL,
  mime_type text NOT NULL CHECK (mime_type = 'application/pdf'),
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 2097152),
  is_deleted boolean NOT NULL DEFAULT false,
  deleted_at timestamptz,
  deleted_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  deletion_reason text,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_resume_metadata_active
  ON public.resume_metadata (is_deleted, uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_resume_metadata_candidate
  ON public.resume_metadata (candidate_id);

-- ----------------------------------------------------------------------------
-- 6. applications
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.cp_app_ref_seq START WITH 100001 INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id text NOT NULL UNIQUE
    DEFAULT ('APP-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.cp_app_ref_seq')::text, 6, '0')),
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  candidate_id uuid NOT NULL REFERENCES public.candidates(id) ON DELETE CASCADE,
  resume_id uuid REFERENCES public.resume_metadata(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'Applied'
    CHECK (status IN (
      'Applied',
      'Under Review',
      'Shortlisted',
      'Interview Scheduled',
      'Selected',
      'Rejected',
      'Withdrawn'
    )),
  custom_answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  applied_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_applications_job_candidate UNIQUE (job_id, candidate_id)
);

-- Link resume_metadata.application_id back to applications cleanly
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'fk_resume_metadata_application'
      AND table_name = 'resume_metadata'
  ) THEN
    ALTER TABLE public.resume_metadata
      ADD CONSTRAINT fk_resume_metadata_application
      FOREIGN KEY (application_id)
      REFERENCES public.applications(id)
      ON DELETE SET NULL;
  END IF;
END $$;

DROP TRIGGER IF EXISTS trg_applications_updated_at ON public.applications;
CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.cp_set_updated_at();

CREATE INDEX IF NOT EXISTS idx_applications_job_status_date
  ON public.applications (job_id, status, applied_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_status_date
  ON public.applications (status, applied_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_candidate
  ON public.applications (candidate_id);
CREATE INDEX IF NOT EXISTS idx_applications_applied_at
  ON public.applications (applied_at DESC);

-- ----------------------------------------------------------------------------
-- 7. application_status_history
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.application_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  old_status text,
  new_status text NOT NULL,
  changed_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  change_reason text,
  changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_app_status_history_app_id
  ON public.application_status_history (application_id, changed_at DESC);

-- ----------------------------------------------------------------------------
-- 8. application_notes (Internal HR notes)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.application_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  author_id uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  author_email text,
  note text NOT NULL CHECK (char_length(trim(note)) >= 1),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_app_notes_app_id
  ON public.application_notes (application_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 9. audit_logs
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  actor_email text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
  ON public.audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity
  ON public.audit_logs (entity_type, entity_id);

-- ----------------------------------------------------------------------------
-- 10. portal_settings & backup_records (Storage thresholds, retention, exports)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.portal_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  storage_limit_mb integer NOT NULL DEFAULT 500 CHECK (storage_limit_mb >= 50 AND storage_limit_mb <= 102400),
  warning_threshold_pct integer NOT NULL DEFAULT 80 CHECK (warning_threshold_pct BETWEEN 50 AND 95),
  rejected_retention_days integer NOT NULL DEFAULT 90 CHECK (rejected_retention_days >= 7),
  withdrawn_retention_days integer NOT NULL DEFAULT 60 CHECK (withdrawn_retention_days >= 7),
  privacy_policy_text text NOT NULL DEFAULT 'By submitting this application, you consent to Flamingoaura Private Limited collecting and processing your personal details and resume solely for recruitment and evaluation purposes.',
  updated_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.portal_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

DROP TRIGGER IF EXISTS trg_portal_settings_updated_at ON public.portal_settings;
CREATE TRIGGER trg_portal_settings_updated_at
  BEFORE UPDATE ON public.portal_settings
  FOR EACH ROW EXECUTE FUNCTION public.cp_set_updated_at();

CREATE TABLE IF NOT EXISTS public.backup_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_type text NOT NULL CHECK (backup_type IN ('full_json', 'candidates_csv', 'applications_excel', 'resumes_manifest')),
  record_count integer NOT NULL DEFAULT 0,
  exported_by uuid REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  exported_by_email text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
