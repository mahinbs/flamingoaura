# Flamingoaura Career Portal — Supabase Setup, Admin Bootstrap & Deployment Guide

## 1. Architecture Overview
The Career Portal is built as a modular, self-contained feature under `src/modules/careers/`, backed by **Supabase Free Plan**:
- **PostgreSQL Database**: 11 normalized tables (`admin_profiles`, `jobs`, `job_questions`, `candidates`, `resume_metadata`, `applications`, `application_status_history`, `application_notes`, `audit_logs`, `portal_settings`, `backup_records`).
- **Supabase Auth**: Email & password authentication for HR/Admin users (public registration disabled).
- **Supabase Storage**: Private `resumes` bucket (`public = false`, `2 MB` max size, `application/pdf` only) accessed exclusively via temporary signed URLs generated for authenticated admins.
- **Row Level Security (RLS) & Server RPCs**: All sensitive tables lock direct public access. Public job applications flow through `submit_job_application(...)` (`SECURITY DEFINER`) with server-side PDF, deadline, rate-limit, and duplicate-application checks.

---

## 2. Supabase Project & SQL Migration Setup
1. Create a free-tier project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard and execute the migration files in order:
   1. `supabase/migrations/001_career_portal_schema.sql`
   2. `supabase/migrations/002_rls_and_storage.sql`
   3. `supabase/migrations/003_rpc_functions.sql`
3. Verify in **Storage** that the private bucket `resumes` exists (`Public: OFF`, `2 MB` limit, `application/pdf`).

---

## 3. Creating the Initial Super-Admin Account (One-Time Setup)
**Never hardcode admin passwords in frontend code or create public admin signup pages.**
1. In Supabase Dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Enter your HR/Administrator email (e.g. `admin@flamingoaura.com`) and a strong password, and enable **Auto Confirm User**.
3. Open **SQL Editor**, edit the email inside `supabase/migrations/004_admin_setup.sql` to match your user email, and execute it once:
   ```sql
   INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
   SELECT u.id, u.email, 'HR Super Admin', 'super_admin', true
   FROM auth.users u
   WHERE lower(u.email) = lower('admin@flamingoaura.com')
   ON CONFLICT (id) DO UPDATE SET role = 'super_admin', is_active = true;
   ```
4. Sign in at `/admin/login`.

---

## 4. Environment Variables Configuration
This repository uses Create React App (`react-scripts`), which reads `REACT_APP_*` environment variables at build time.
1. Copy `.env.example` to `.env.local`:
   ```env
   REACT_APP_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```
2. **Security Rule:** Never expose the Supabase `service_role` key in `.env.local` or any frontend variable.
3. On **Vercel** (existing hosting in `vercel.json`): add `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables** and redeploy.

---

## 5. Backup & Data Retention Operations (Free Tier)
Because Supabase Free Plan does not include automated point-in-time recovery backups:
1. Open `/admin/settings` weekly or before any bulk cleanup.
2. Click **Export Full Database (.json)**, **Export Candidates (.csv)**, and **Export Resume Storage Manifest (.csv)** to store offline backups.
3. To back up binary PDF files from the private `resumes` bucket, use the Supabase CLI with your project credentials:
   ```bash
   supabase storage cp -r ss:///resumes ./backup-resumes
   ```
4. Use `/admin/resumes` to review **Rejected** or **Withdrawn** candidates' resumes after your configured retention window (default 90 / 60 days). **Selected** candidates' resumes are protected from deletion.
