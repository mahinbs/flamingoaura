import {
  assertSupabaseConfigured,
  isSupabaseConfigured,
  supabase,
} from "../../../lib/supabaseClient";
import {
  sanitizeFilename,
  validatePdfFile,
} from "../utils/formatters";

export async function fetchPublishedJobs({
  search = "",
  department = "",
  location = "",
  employmentType = "",
  experienceBucket = "",
  page = 1,
  pageSize = 10,
} = {}) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      jobs: [],
      totalCount: 0,
      facets: { departments: [], locations: [] },
      notConfigured: true,
    };
  }

  const today = new Date().toISOString().slice(0, 10);
  let query = supabase
    .from("jobs")
    .select(
      "id, job_code, title, department, category, employment_type, work_location, work_mode, vacancies, experience_required, experience_min_years, education_qualification, salary_range, about_role, application_deadline, application_method, published_at",
      { count: "exact" }
    )
    .eq("status", "published")
    .or(`application_deadline.is.null,application_deadline.gte.${today}`);

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    query = query.or(
      `title.ilike.%${trimmedSearch}%,job_code.ilike.%${trimmedSearch}%,department.ilike.%${trimmedSearch}%`
    );
  }

  if (department) {
    query = query.eq("department", department);
  }
  if (location) {
    query = query.eq("work_location", location);
  }
  if (employmentType) {
    query = query.eq("employment_type", employmentType);
  }
  if (experienceBucket === "fresher") {
    query = query.lte("experience_min_years", 1);
  } else if (experienceBucket === "mid") {
    query = query.gte("experience_min_years", 2).lte("experience_min_years", 5);
  } else if (experienceBucket === "senior") {
    query = query.gte("experience_min_years", 5);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const [{ data, error, count }, facetsRes] = await Promise.all([
    query.order("published_at", { ascending: false }).range(from, to),
    supabase
      .from("jobs")
      .select("department, work_location")
      .eq("status", "published")
      .or(`application_deadline.is.null,application_deadline.gte.${today}`),
  ]);

  if (error) {
    throw new Error(error.message || "Failed to load open positions.");
  }

  const deptSet = new Set();
  const locSet = new Set();
  (facetsRes.data || []).forEach((row) => {
    if (row.department) deptSet.add(row.department);
    if (row.work_location) locSet.add(row.work_location);
  });

  return {
    jobs: data || [],
    totalCount: count || 0,
    facets: {
      departments: Array.from(deptSet).sort(),
      locations: Array.from(locSet).sort(),
    },
    notConfigured: false,
  };
}

export async function fetchPublishedJobById(jobId) {
  const client = assertSupabaseConfigured();
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      jobId
    );

  let query = client
    .from("jobs")
    .select("*")
    .eq("status", "published");

  query = isUuid ? query.eq("id", jobId) : query.eq("job_code", jobId);

  const { data: job, error } = await query.maybeSingle();
  if (error) {
    throw new Error(error.message || "Failed to load job details.");
  }
  if (!job) {
    return null;
  }

  const { data: questions, error: qErr } = await client
    .from("job_questions")
    .select("*")
    .eq("job_id", job.id)
    .order("sort_order", { ascending: true });

  if (qErr) {
    throw new Error(qErr.message || "Failed to load job application questions.");
  }

  return { ...job, questions: questions || [] };
}

export async function fetchPublicPrivacyPolicy() {
  if (!isSupabaseConfigured || !supabase) {
    return "By submitting this application, you consent to Flamingoaura Private Limited collecting and processing your personal details and resume solely for recruitment and evaluation purposes.";
  }

  const { data, error } = await supabase.rpc("get_public_privacy_policy");
  if (error || !data) {
    return "By submitting this application, you consent to Flamingoaura Private Limited collecting and processing your personal details and resume solely for recruitment and evaluation purposes.";
  }
  return data;
}

export async function submitCandidateApplication({
  jobId,
  formValues,
  resumeFile,
  customAnswers,
}) {
  const client = assertSupabaseConfigured();

  const fileValidationError = validatePdfFile(resumeFile);
  if (fileValidationError) {
    throw new Error(fileValidationError);
  }

  const uniqueToken =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  const safeName = sanitizeFilename(resumeFile.name);
  const storagePath = `applications/${jobId}/${uniqueToken}-${safeName.endsWith(".pdf") ? safeName : `${safeName}.pdf`}`;

  // 1. Upload PDF to private Supabase Storage bucket
  const { error: uploadError } = await client.storage
    .from("resumes")
    .upload(storagePath, resumeFile, {
      contentType: "application/pdf",
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      uploadError.message || "Failed to upload resume PDF. Please try again."
    );
  }

  // 2. Submit transactional application via RPC
  const { data, error: rpcError } = await client.rpc(
    "submit_job_application",
    {
      p_job_id: jobId,
      p_full_name: formValues.fullName.trim(),
      p_email: formValues.email.trim(),
      p_phone: formValues.phone.trim(),
      p_current_location: formValues.currentLocation.trim(),
      p_educational_qualification: formValues.educationalQualification.trim(),
      p_experience_years: formValues.experienceYears.trim(),
      p_technical_skills: formValues.technicalSkills.trim(),
      p_linkedin_url: formValues.linkedinUrl?.trim() || null,
      p_portfolio_url: formValues.portfolioUrl?.trim() || null,
      p_consent_given: Boolean(formValues.consentGiven),
      p_custom_answers: customAnswers || [],
      p_storage_path: storagePath,
      p_original_filename: resumeFile.name,
      p_mime_type: "application/pdf",
      p_file_size_bytes: resumeFile.size,
    }
  );

  if (rpcError) {
    // Attempt cleanup of orphaned file if submission failed (note: anon delete is restricted by RLS, handled gracefully)
    try {
      await client.storage.from("resumes").remove([storagePath]);
    } catch {
      // Ignored safely
    }
    throw new Error(
      rpcError.message || "Unable to submit your application. Please try again."
    );
  }

  return data;
}
