import { assertSupabaseConfigured } from "../../../lib/supabaseClient";
import { downloadCsv, downloadExcelWorkbook } from "../../../utils/excelExport";
import { formatBytes, formatDateTime } from "../utils/formatters";

async function writeAuditLog({ action, entityType, entityId, details = {} }) {
  const client = assertSupabaseConfigured();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return;

  await client.from("audit_logs").insert({
    actor_id: user.id,
    actor_email: user.email,
    action,
    entity_type: entityType,
    entity_id: entityId ? String(entityId) : null,
    details,
  });
}

// ============================================================================
// DASHBOARD
// ============================================================================
export async function fetchAdminDashboardData() {
  const client = assertSupabaseConfigured();

  const [statsRes, recentAppsRes, recentLogsRes] = await Promise.all([
    client.rpc("get_admin_dashboard_stats"),
    client
      .from("applications")
      .select(
        "id, reference_id, status, applied_at, candidate:candidates(id, full_name, email), job:jobs(id, job_code, title, department)"
      )
      .order("applied_at", { ascending: false })
      .limit(8),
    client
      .from("audit_logs")
      .select("id, actor_email, action, entity_type, entity_id, details, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  if (statsRes.error) {
    throw new Error(statsRes.error.message || "Failed to load dashboard metrics.");
  }
  if (recentAppsRes.error) {
    throw new Error(recentAppsRes.error.message || "Failed to load recent applications.");
  }

  return {
    stats: statsRes.data,
    recentApplications: recentAppsRes.data || [],
    recentActivity: recentLogsRes.data || [],
  };
}

// ============================================================================
// JOBS MANAGEMENT
// ============================================================================
export async function fetchAdminJobs({
  search = "",
  status = "",
  department = "",
  page = 1,
  pageSize = 25,
} = {}) {
  const client = assertSupabaseConfigured();
  let query = client
    .from("jobs")
    .select("*", { count: "exact" });

  if (search.trim()) {
    const q = search.trim();
    query = query.or(
      `title.ilike.%${q}%,job_code.ilike.%${q}%,department.ilike.%${q}%,work_location.ilike.%${q}%`
    );
  }
  if (status) {
    query = query.eq("status", status);
  }
  if (department) {
    query = query.eq("department", department);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message || "Failed to fetch jobs.");
  }

  // Fetch application counts per job on current page efficiently
  const jobIds = (data || []).map((j) => j.id);
  const countsMap = {};
  if (jobIds.length > 0) {
    const { data: appRows } = await client
      .from("applications")
      .select("job_id")
      .in("job_id", jobIds);
    (appRows || []).forEach((row) => {
      countsMap[row.job_id] = (countsMap[row.job_id] || 0) + 1;
    });
  }

  return {
    jobs: (data || []).map((j) => ({
      ...j,
      application_count: countsMap[j.id] || 0,
    })),
    totalCount: count || 0,
  };
}

export async function fetchAllJobsLight() {
  const client = assertSupabaseConfigured();
  const { data, error } = await client
    .from("jobs")
    .select("id, job_code, title, department, status")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message || "Failed to load jobs filter list.");
  }
  return data || [];
}

export async function fetchAdminJobById(jobId) {
  const client = assertSupabaseConfigured();
  const [{ data: job, error }, { data: questions, error: qErr }] =
    await Promise.all([
      client.from("jobs").select("*").eq("id", jobId).maybeSingle(),
      client
        .from("job_questions")
        .select("*")
        .eq("job_id", jobId)
        .order("sort_order", { ascending: true }),
    ]);

  if (error) throw new Error(error.message || "Failed to load job.");
  if (qErr) throw new Error(qErr.message || "Failed to load job questions.");
  if (!job) return null;

  return { ...job, questions: questions || [] };
}

export async function saveAdminJob({ jobId = null, payload, questions = [] }) {
  const client = assertSupabaseConfigured();
  const {
    data: { user },
  } = await client.auth.getUser();

  const record = {
    ...(payload.job_code?.trim() ? { job_code: payload.job_code.trim() } : {}),
    title: payload.title.trim(),
    department: payload.department.trim(),
    category: payload.category.trim() || "Engineering",
    employment_type: payload.employment_type,
    work_location: payload.work_location.trim(),
    work_mode: payload.work_mode,
    vacancies: Number(payload.vacancies) || 1,
    experience_required: payload.experience_required.trim(),
    experience_min_years: Number(payload.experience_min_years) || 0,
    experience_max_years:
      payload.experience_max_years !== "" && payload.experience_max_years != null
        ? Number(payload.experience_max_years)
        : null,
    education_qualification: payload.education_qualification.trim(),
    salary_range: payload.salary_range?.trim() || null,
    about_role: payload.about_role.trim(),
    responsibilities: payload.responsibilities || [],
    required_skills: payload.required_skills || [],
    preferred_skills: payload.preferred_skills || [],
    qualifications: payload.qualifications || [],
    benefits: payload.benefits || [],
    additional_info: payload.additional_info?.trim() || null,
    application_deadline: payload.application_deadline || null,
    application_method: payload.application_method || "portal",
    application_email: payload.application_email?.trim() || null,
    status: payload.status || "draft",
  };

  if (record.status === "published" && !payload.published_at) {
    record.published_at = new Date().toISOString();
  }
  if (record.status === "closed") {
    record.closed_at = new Date().toISOString();
  }

  let savedJob;
  if (jobId) {
    const { data, error } = await client
      .from("jobs")
      .update(record)
      .eq("id", jobId)
      .select("*")
      .single();
    if (error) throw new Error(error.message || "Failed to update job.");
    savedJob = data;
  } else {
    const { data, error } = await client
      .from("jobs")
      .insert({ ...record, created_by: user?.id || null })
      .select("*")
      .single();
    if (error) throw new Error(error.message || "Failed to create job.");
    savedJob = data;
  }

  // Sync custom questions cleanly
  await client.from("job_questions").delete().eq("job_id", savedJob.id);

  const validQuestions = (questions || [])
    .filter((q) => q.question_text?.trim())
    .map((q, idx) => ({
      job_id: savedJob.id,
      question_text: q.question_text.trim(),
      question_type: q.question_type || "short_text",
      options: Array.isArray(q.options) ? q.options : [],
      is_required: Boolean(q.is_required),
      sort_order: idx,
    }));

  if (validQuestions.length > 0) {
    const { error: qInsertErr } = await client
      .from("job_questions")
      .insert(validQuestions);
    if (qInsertErr) {
      throw new Error(qInsertErr.message || "Job saved, but failed saving questions.");
    }
  }

  await writeAuditLog({
    action: jobId ? "JOB_UPDATED" : "JOB_CREATED",
    entityType: "job",
    entityId: savedJob.id,
    details: {
      job_code: savedJob.job_code,
      title: savedJob.title,
      status: savedJob.status,
    },
  });

  return savedJob;
}

export async function updateAdminJobStatus(jobId, nextStatus) {
  const client = assertSupabaseConfigured();
  const patch = { status: nextStatus };
  if (nextStatus === "published") {
    patch.published_at = new Date().toISOString();
    patch.closed_at = null;
  } else if (nextStatus === "closed") {
    patch.closed_at = new Date().toISOString();
  }

  const { data, error } = await client
    .from("jobs")
    .update(patch)
    .eq("id", jobId)
    .select("*")
    .single();

  if (error) throw new Error(error.message || "Failed to update job status.");

  await writeAuditLog({
    action: `JOB_${nextStatus.toUpperCase()}`,
    entityType: "job",
    entityId: jobId,
    details: { job_code: data.job_code, title: data.title, status: nextStatus },
  });

  return data;
}

export async function duplicateAdminJob(jobId) {
  const existing = await fetchAdminJobById(jobId);
  if (!existing) throw new Error("Original job not found.");

  const {
    id: _id,
    job_code: _code,
    created_at: _ca,
    updated_at: _ua,
    published_at: _pa,
    closed_at: _cla,
    questions,
    ...rest
  } = existing;

  return saveAdminJob({
    jobId: null,
    payload: {
      ...rest,
      title: `${existing.title} (Copy)`,
      status: "draft",
      published_at: null,
    },
    questions,
  });
}

export async function deleteAdminJob(jobId) {
  const client = assertSupabaseConfigured();
  const { data: existing } = await client
    .from("jobs")
    .select("job_code, title")
    .eq("id", jobId)
    .maybeSingle();

  const { error } = await client.from("jobs").delete().eq("id", jobId);
  if (error) throw new Error(error.message || "Failed to delete job.");

  await writeAuditLog({
    action: "JOB_DELETED",
    entityType: "job",
    entityId: jobId,
    details: existing || {},
  });
}

// ============================================================================
// APPLICATIONS MANAGEMENT
// ============================================================================
export async function fetchAdminApplications({
  search = "",
  jobId = "",
  status = "",
  dateFrom = "",
  dateTo = "",
  page = 1,
  pageSize = 25,
} = {}) {
  const client = assertSupabaseConfigured();

  // If searching candidate name/email/phone, resolve matching candidate IDs first
  let candidateIdsFilter = null;
  if (search.trim()) {
    const q = search.trim();
    const { data: candMatches } = await client
      .from("candidates")
      .select("id")
      .or(`full_name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%`)
      .limit(200);
    candidateIdsFilter = (candMatches || []).map((c) => c.id);
    if (candidateIdsFilter.length === 0) {
      // Also check reference_id
      const { data: refMatch, count: refCount } = await client
        .from("applications")
        .select(
          "id, reference_id, status, custom_answers, applied_at, updated_at, job:jobs(id, job_code, title, department), candidate:candidates(*), resume:resume_metadata(id, original_filename, file_size_bytes, storage_path, is_deleted, uploaded_at)",
          { count: "exact" }
        )
        .ilike("reference_id", `%${q}%`)
        .order("applied_at", { ascending: false })
        .range((page - 1) * pageSize, page * pageSize - 1);

      return { applications: refMatch || [], totalCount: refCount || 0 };
    }
  }

  let query = client
    .from("applications")
    .select(
      "id, reference_id, status, custom_answers, applied_at, updated_at, job:jobs(id, job_code, title, department), candidate:candidates(*), resume:resume_metadata(id, original_filename, file_size_bytes, storage_path, is_deleted, uploaded_at)",
      { count: "exact" }
    );

  if (candidateIdsFilter) {
    query = query.in("candidate_id", candidateIdsFilter);
  }
  if (jobId) {
    query = query.eq("job_id", jobId);
  }
  if (status) {
    query = query.eq("status", status);
  }
  if (dateFrom) {
    query = query.gte("applied_at", `${dateFrom}T00:00:00.000Z`);
  }
  if (dateTo) {
    query = query.lte("applied_at", `${dateTo}T23:59:59.999Z`);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query
    .order("applied_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message || "Failed to load applications.");
  }

  return {
    applications: data || [],
    totalCount: count || 0,
  };
}

export async function fetchApplicationHistoryAndNotes(applicationId) {
  const client = assertSupabaseConfigured();

  const [historyRes, notesRes] = await Promise.all([
    client
      .from("application_status_history")
      .select("id, old_status, new_status, change_reason, changed_at, changed_by")
      .eq("application_id", applicationId)
      .order("changed_at", { ascending: false }),
    client
      .from("application_notes")
      .select("id, author_email, note, created_at")
      .eq("application_id", applicationId)
      .order("created_at", { ascending: false }),
  ]);

  if (historyRes.error) throw new Error(historyRes.error.message);
  if (notesRes.error) throw new Error(notesRes.error.message);

  return {
    history: historyRes.data || [],
    notes: notesRes.data || [],
  };
}

export async function updateApplicationStatus(applicationId, newStatus, reason = "") {
  const client = assertSupabaseConfigured();
  const { data, error } = await client.rpc("admin_update_application_status", {
    p_application_id: applicationId,
    p_new_status: newStatus,
    p_reason: reason || null,
  });

  if (error) {
    throw new Error(error.message || "Failed to update application status.");
  }
  return data;
}

export async function addApplicationNote(applicationId, noteText) {
  const client = assertSupabaseConfigured();
  const {
    data: { user },
  } = await client.auth.getUser();

  const { data, error } = await client
    .from("application_notes")
    .insert({
      application_id: applicationId,
      author_id: user?.id || null,
      author_email: user?.email || "Admin",
      note: noteText.trim(),
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message || "Failed to save note.");
  }

  await writeAuditLog({
    action: "APPLICATION_NOTE_ADDED",
    entityType: "application",
    entityId: applicationId,
    details: { note_preview: noteText.trim().slice(0, 80) },
  });

  return data;
}

// ============================================================================
// CANDIDATES DIRECTORY
// ============================================================================
export async function fetchAdminCandidates({
  search = "",
  page = 1,
  pageSize = 25,
} = {}) {
  const client = assertSupabaseConfigured();
  let query = client
    .from("candidates")
    .select(
      "*, applications(id, reference_id, status, applied_at, job:jobs(id, job_code, title))",
      { count: "exact" }
    );

  if (search.trim()) {
    const q = search.trim();
    query = query.or(
      `full_name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%,technical_skills.ilike.%${q}%,current_location.ilike.%${q}%`
    );
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message || "Failed to load candidates.");
  }

  return { candidates: data || [], totalCount: count || 0 };
}

export async function deleteCandidatePermanently(candidateId) {
  const client = assertSupabaseConfigured();

  // Fetch all active resume paths belonging to this candidate
  const { data: resumes, error: rErr } = await client
    .from("resume_metadata")
    .select("id, storage_bucket, storage_path")
    .eq("candidate_id", candidateId)
    .eq("is_deleted", false);

  if (rErr) throw new Error(rErr.message);

  // Check if candidate has any Selected application
  const { data: selectedApps } = await client
    .from("applications")
    .select("id")
    .eq("candidate_id", candidateId)
    .eq("status", "Selected");

  if ((selectedApps || []).length > 0) {
    throw new Error(
      "Safety lock: this candidate has a 'Selected' application. Change status before permanent deletion."
    );
  }

  const paths = (resumes || []).map((r) => r.storage_path).filter(Boolean);
  if (paths.length > 0) {
    const { error: storageErr } = await client.storage
      .from("resumes")
      .remove(paths);
    if (storageErr) {
      throw new Error(
        `Storage deletion failed (${storageErr.message}). Candidate was not deleted.`
      );
    }
  }

  const { data: candInfo } = await client
    .from("candidates")
    .select("full_name, email")
    .eq("id", candidateId)
    .maybeSingle();

  const { error: delErr } = await client
    .from("candidates")
    .delete()
    .eq("id", candidateId);

  if (delErr) throw new Error(delErr.message || "Failed to delete candidate.");

  await writeAuditLog({
    action: "CANDIDATE_PERMANENTLY_DELETED",
    entityType: "candidate",
    entityId: candidateId,
    details: { ...(candInfo || {}), deleted_resumes: paths.length },
  });
}

// ============================================================================
// RESUMES & STORAGE MANAGEMENT
// ============================================================================
export async function fetchAdminResumes({
  search = "",
  jobId = "",
  status = "",
  page = 1,
  pageSize = 25,
} = {}) {
  const client = assertSupabaseConfigured();

  // Fetch active resumes joined with candidate & application/job
  let query = client
    .from("resume_metadata")
    .select(
      "id, storage_bucket, storage_path, original_filename, file_size_bytes, uploaded_at, is_deleted, candidate:candidates(id, full_name, email), application:applications!fk_resume_metadata_application(id, reference_id, status, job_id, job:jobs(id, job_code, title))",
      { count: "exact" }
    )
    .eq("is_deleted", false);

  if (search.trim()) {
    const q = search.trim();
    const { data: cands } = await client
      .from("candidates")
      .select("id")
      .or(`full_name.ilike.%${q}%,email.ilike.%${q}%`)
      .limit(200);
    const ids = (cands || []).map((c) => c.id);
    if (ids.length === 0) {
      return { resumes: [], totalCount: 0 };
    }
    query = query.in("candidate_id", ids);
  }

  if (jobId || status) {
    let appQuery = client.from("applications").select("resume_id").not("resume_id", "is", null);
    if (jobId) appQuery = appQuery.eq("job_id", jobId);
    if (status) appQuery = appQuery.eq("status", status);
    const { data: appMatches } = await appQuery.limit(1000);
    const resumeIds = (appMatches || []).map((a) => a.resume_id).filter(Boolean);
    if (resumeIds.length === 0) {
      return { resumes: [], totalCount: 0 };
    }
    query = query.in("id", resumeIds);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await query
    .order("uploaded_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message || "Failed to load resume records.");
  }

  return {
    resumes: data || [],
    totalCount: count || 0,
  };
}

export async function getSignedResumeUrl(storagePath, downloadFilename = null) {
  const client = assertSupabaseConfigured();
  const options = downloadFilename ? { download: downloadFilename } : undefined;
  const { data, error } = await client.storage
    .from("resumes")
    .createSignedUrl(storagePath, 120, options);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || "Failed to generate temporary signed URL.");
  }

  return data.signedUrl;
}

/**
 * Safely deletes selected resumes:
 * 1. Verifies none belong to Selected candidates.
 * 2. Deletes binary PDFs from private Supabase Storage FIRST.
 * 3. Only if Storage deletion succeeds, marks resume_metadata deleted & clears FK via RPC.
 */
export async function deleteResumesSafely(resumeRows, reason = "Administrator cleanup") {
  const client = assertSupabaseConfigured();
  if (!Array.isArray(resumeRows) || resumeRows.length === 0) {
    throw new Error("No resumes selected for deletion.");
  }

  const selectedBlocked = resumeRows.filter(
    (r) => r.application?.status === "Selected"
  );
  if (selectedBlocked.length > 0) {
    throw new Error(
      `Cannot delete ${selectedBlocked.length} resume(s) belonging to Selected candidates.`
    );
  }

  const storagePaths = resumeRows.map((r) => r.storage_path).filter(Boolean);
  if (storagePaths.length > 0) {
    const { error: storageErr } = await client.storage
      .from("resumes")
      .remove(storagePaths);

    if (storageErr) {
      throw new Error(
        `Storage deletion failed: ${storageErr.message}. Database records were kept intact.`
      );
    }
  }

  const resumeIds = resumeRows.map((r) => r.id);
  const { data, error: rpcErr } = await client.rpc(
    "admin_finalize_resume_deletion",
    {
      p_resume_ids: resumeIds,
      p_reason: reason,
    }
  );

  if (rpcErr) {
    throw new Error(
      rpcErr.message || "Failed to finalize resume deletion metadata."
    );
  }

  return data;
}

// ============================================================================
// SETTINGS, BACKUPS, RETENTION & EXPORTS
// ============================================================================
export async function fetchPortalSettings() {
  const client = assertSupabaseConfigured();
  const { data, error } = await client
    .from("portal_settings")
    .select("*")
    .eq("id", 1)
    .single();
  if (error) throw new Error(error.message || "Failed to load portal settings.");
  return data;
}

export async function updatePortalSettings(values) {
  const client = assertSupabaseConfigured();
  const {
    data: { user },
  } = await client.auth.getUser();

  const { data, error } = await client
    .from("portal_settings")
    .update({
      storage_limit_mb: Number(values.storage_limit_mb) || 500,
      warning_threshold_pct: Number(values.warning_threshold_pct) || 80,
      rejected_retention_days: Number(values.rejected_retention_days) || 90,
      withdrawn_retention_days: Number(values.withdrawn_retention_days) || 60,
      privacy_policy_text: values.privacy_policy_text.trim(),
      updated_by: user?.id || null,
    })
    .eq("id", 1)
    .select("*")
    .single();

  if (error) throw new Error(error.message || "Failed to save settings.");

  await writeAuditLog({
    action: "SETTINGS_UPDATED",
    entityType: "portal_settings",
    entityId: "1",
    details: {
      storage_limit_mb: data.storage_limit_mb,
      rejected_retention_days: data.rejected_retention_days,
    },
  });

  return data;
}

export async function fetchBackupRecords() {
  const client = assertSupabaseConfigured();
  const { data, error } = await client
    .from("backup_records")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw new Error(error.message || "Failed to load backup history.");
  return data || [];
}

async function recordBackupEvent(backupType, recordCount, notes) {
  const client = assertSupabaseConfigured();
  const {
    data: { user },
  } = await client.auth.getUser();

  await client.from("backup_records").insert({
    backup_type: backupType,
    record_count: recordCount,
    exported_by: user?.id || null,
    exported_by_email: user?.email || "Admin",
    notes,
  });

  await writeAuditLog({
    action: "DATA_BACKUP_EXPORTED",
    entityType: "backup",
    entityId: backupType,
    details: { record_count: recordCount, notes },
  });
}

export async function exportApplicationsToExcel(applications) {
  const rows = (applications || []).map((app) => [
    app.reference_id,
    formatDateTime(app.applied_at),
    app.job?.job_code || "",
    app.job?.title || "",
    app.job?.department || "",
    app.candidate?.full_name || "",
    app.candidate?.email || "",
    app.candidate?.phone || "",
    app.candidate?.current_location || "",
    app.candidate?.experience_years || "",
    app.candidate?.educational_qualification || "",
    app.candidate?.technical_skills || "",
    app.status,
    app.resume?.original_filename || "Deleted / None",
  ]);

  downloadExcelWorkbook({
    filename: `flamingoaura-applications-${new Date().toISOString().slice(0, 10)}.xls`,
    sheets: [
      {
        name: "Applications",
        headers: [
          "Reference ID",
          "Applied At",
          "Job Code",
          "Job Title",
          "Department",
          "Candidate Name",
          "Email",
          "Phone",
          "Location",
          "Experience",
          "Education",
          "Skills",
          "Status",
          "Resume File",
        ],
        colWidths: [120, 130, 100, 180, 130, 150, 180, 115, 120, 100, 140, 220, 115, 160],
        rows,
      },
    ],
  });

  await recordBackupEvent(
    "applications_excel",
    rows.length,
    "Exported filtered applications workbook (.xls)"
  );
}

export async function exportCandidatesCsv() {
  const client = assertSupabaseConfigured();
  const { data, error } = await client
    .from("candidates")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  const rows = (data || []).map((c) => [
    c.id,
    c.full_name,
    c.email,
    c.phone,
    c.current_location,
    c.educational_qualification,
    c.experience_years,
    c.technical_skills,
    c.linkedin_url || "",
    c.portfolio_url || "",
    formatDateTime(c.created_at),
  ]);

  downloadCsv({
    filename: `flamingoaura-candidates-${new Date().toISOString().slice(0, 10)}.csv`,
    headers: [
      "Candidate ID",
      "Full Name",
      "Email",
      "Phone",
      "Current Location",
      "Education",
      "Experience",
      "Technical Skills",
      "LinkedIn",
      "Portfolio",
      "Created At",
    ],
    rows,
  });

  await recordBackupEvent(
    "candidates_csv",
    rows.length,
    "Exported full candidates directory CSV"
  );
  return rows.length;
}

export async function exportFullDatabaseBackupJson() {
  const client = assertSupabaseConfigured();
  const [jobsRes, candRes, appsRes, resRes, histRes, notesRes] =
    await Promise.all([
      client.from("jobs").select("*"),
      client.from("candidates").select("*"),
      client.from("applications").select("*"),
      client.from("resume_metadata").select("*"),
      client.from("application_status_history").select("*"),
      client.from("application_notes").select("*"),
    ]);

  const backupPayload = {
    exportedAt: new Date().toISOString(),
    source: "Flamingoaura Career Portal (Supabase Free Plan)",
    counts: {
      jobs: jobsRes.data?.length || 0,
      candidates: candRes.data?.length || 0,
      applications: appsRes.data?.length || 0,
      resume_metadata: resRes.data?.length || 0,
    },
    tables: {
      jobs: jobsRes.data || [],
      candidates: candRes.data || [],
      applications: appsRes.data || [],
      resume_metadata: resRes.data || [],
      application_status_history: histRes.data || [],
      application_notes: notesRes.data || [],
    },
  };

  const blob = new Blob([JSON.stringify(backupPayload, null, 2)], {
    type: "application/json;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `flamingoaura-career-db-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  const totalRecords =
    backupPayload.counts.jobs +
    backupPayload.counts.candidates +
    backupPayload.counts.applications;

  await recordBackupEvent(
    "full_json",
    totalRecords,
    "Exported full Career Portal database JSON snapshot"
  );
  return backupPayload.counts;
}

export async function exportResumeStorageManifest() {
  const client = assertSupabaseConfigured();
  const { data, error } = await client
    .from("resume_metadata")
    .select(
      "id, storage_bucket, storage_path, original_filename, file_size_bytes, uploaded_at, candidate:candidates(full_name, email)"
    )
    .eq("is_deleted", false)
    .order("uploaded_at", { ascending: false });

  if (error) throw new Error(error.message);

  const rows = (data || []).map((r) => [
    r.id,
    r.candidate?.full_name || "",
    r.candidate?.email || "",
    r.original_filename,
    formatBytes(r.file_size_bytes),
    r.storage_path,
    formatDateTime(r.uploaded_at),
  ]);

  downloadCsv({
    filename: `flamingoaura-resumes-manifest-${new Date().toISOString().slice(0, 10)}.csv`,
    headers: [
      "Resume ID",
      "Candidate Name",
      "Candidate Email",
      "Filename",
      "File Size",
      "Private Storage Path",
      "Uploaded At",
    ],
    rows,
  });

  await recordBackupEvent(
    "resumes_manifest",
    rows.length,
    "Exported private resume storage manifest CSV"
  );
  return rows.length;
}
