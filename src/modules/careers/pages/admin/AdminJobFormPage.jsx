import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { CloseIcon } from "../../../../app/elements/BrandIcons";
import {
  fetchAdminJobById,
  saveAdminJob,
} from "../../services/adminCareerService";
import {
  EMPLOYMENT_TYPES,
  WORK_MODES,
} from "../../utils/formatters";

const DEFAULT_FORM = {
  job_code: "",
  title: "",
  department: "",
  category: "Engineering",
  employment_type: "Full-Time",
  work_location: "Hyderabad, Telangana",
  work_mode: "Hybrid",
  vacancies: 1,
  experience_required: "2–5 Years",
  experience_min_years: 2,
  experience_max_years: 5,
  education_qualification: "Bachelor's Degree in Engineering / Technology or Equivalent",
  salary_range: "",
  about_role: "",
  responsibilitiesText: "",
  requiredSkillsText: "",
  preferredSkillsText: "",
  qualificationsText: "",
  benefitsText: "",
  additional_info: "",
  application_deadline: "",
  application_method: "portal",
  application_email: "",
  status: "draft",
  published_at: null,
};

function linesToArray(text) {
  return String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function AdminJobFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(DEFAULT_FORM);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    setLoading(true);
    fetchAdminJobById(id)
      .then((job) => {
        if (!active || !job) return;
        setForm({
          job_code: job.job_code || "",
          title: job.title || "",
          department: job.department || "",
          category: job.category || "Engineering",
          employment_type: job.employment_type || "Full-Time",
          work_location: job.work_location || "",
          work_mode: job.work_mode || "Hybrid",
          vacancies: job.vacancies || 1,
          experience_required: job.experience_required || "",
          experience_min_years: job.experience_min_years ?? 0,
          experience_max_years: job.experience_max_years ?? "",
          education_qualification: job.education_qualification || "",
          salary_range: job.salary_range || "",
          about_role: job.about_role || "",
          responsibilitiesText: (job.responsibilities || []).join("\n"),
          requiredSkillsText: (job.required_skills || []).join("\n"),
          preferredSkillsText: (job.preferred_skills || []).join("\n"),
          qualificationsText: (job.qualifications || []).join("\n"),
          benefitsText: (job.benefits || []).join("\n"),
          additional_info: job.additional_info || "",
          application_deadline: job.application_deadline || "",
          application_method: job.application_method || "portal",
          application_email: job.application_email || "",
          status: job.status || "draft",
          published_at: job.published_at || null,
        });
        setQuestions(
          (job.questions || []).map((q) => ({
            question_text: q.question_text,
            question_type: q.question_type,
            optionsText: (q.options || []).join(", "),
            is_required: q.is_required,
          }))
        );
      })
      .catch((err) => {
        toast.error(err.message || "Failed to load job.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleSave = async (targetStatus) => {
    if (!form.title.trim() || !form.department.trim() || !form.about_role.trim()) {
      toast.error("Job Title, Department, and About the Role are required.");
      return;
    }

    if (
      form.application_method === "email" &&
      !form.application_email.trim()
    ) {
      toast.error("Please provide an application email address.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        status: targetStatus || form.status,
        responsibilities: linesToArray(form.responsibilitiesText),
        required_skills: linesToArray(form.requiredSkillsText),
        preferred_skills: linesToArray(form.preferredSkillsText),
        qualifications: linesToArray(form.qualificationsText),
        benefits: linesToArray(form.benefitsText),
      };

      const formattedQuestions = questions.map((q) => ({
        question_text: q.question_text,
        question_type: q.question_type,
        options: String(q.optionsText || "")
          .split(",")
          .map((o) => o.trim())
          .filter(Boolean),
        is_required: q.is_required,
      }));

      await saveAdminJob({
        jobId: isEdit ? id : null,
        payload,
        questions: formattedQuestions,
      });

      toast.success(
        targetStatus === "published"
          ? "Job published to live Careers portal!"
          : isEdit
          ? "Job changes saved."
          : "Job saved as draft."
      );
      navigate("/admin/jobs");
    } catch (err) {
      toast.error(err.message || "Failed to save job.");
    } finally {
      setSaving(false);
    }
  };

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        question_text: "",
        question_type: "short_text",
        optionsText: "",
        is_required: false,
      },
    ]);
  };

  if (loading) {
    return (
      <div className="fa-form-card">
        <p className="fa-card-text">Loading job editor...</p>
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
          marginBottom: 22,
        }}
      >
        <div>
          <div className="fa-kicker">Job Description Studio</div>
          <h1 className="fa-heading" style={{ fontSize: "1.9rem", margin: 0 }}>
            {isEdit ? `Edit Job (${form.job_code || "Vacancy"})` : "Add New Job Vacancy"}
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <Link to="/admin/jobs" className="fa-btn-ghost">
            ← Back to Jobs
          </Link>
          <button
            type="button"
            className="fa-btn-ghost"
            onClick={() => setShowPreview(true)}
          >
            Preview Job
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave(form.status);
        }}
      >
        {/* 1. Basic Information */}
        <div className="fa-form-card" style={{ marginBottom: 22 }}>
          <h2 className="fa-card-title" style={{ marginBottom: 18 }}>
            1. Basic Information
          </h2>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-title">
                Job Title *
              </label>
              <input
                id="jf-title"
                type="text"
                className="fa-input"
                required
                placeholder="e.g. Senior AI Voice Systems Engineer"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-code">
                Unique Job ID (leave blank to auto-generate FA-YYYY-XXXX)
              </label>
              <input
                id="jf-code"
                type="text"
                className="fa-input"
                placeholder="Auto-generated if blank"
                value={form.job_code}
                onChange={(e) => setForm({ ...form, job_code: e.target.value })}
              />
            </div>
          </div>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-dept">
                Department *
              </label>
              <input
                id="jf-dept"
                type="text"
                className="fa-input"
                required
                placeholder="e.g. Core Digital & AI / SAP Consulting"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-cat">
                Job Category *
              </label>
              <input
                id="jf-cat"
                type="text"
                className="fa-input"
                required
                placeholder="e.g. Engineering, ERP, QA, Healthcare, BPO"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>
          </div>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-type">
                Employment Type *
              </label>
              <select
                id="jf-type"
                className="fa-select"
                value={form.employment_type}
                onChange={(e) =>
                  setForm({ ...form, employment_type: e.target.value })
                }
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-mode">
                Work Mode *
              </label>
              <select
                id="jf-mode"
                className="fa-select"
                value={form.work_mode}
                onChange={(e) => setForm({ ...form, work_mode: e.target.value })}
              >
                {WORK_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-loc">
                Work Location *
              </label>
              <input
                id="jf-loc"
                type="text"
                className="fa-input"
                required
                value={form.work_location}
                onChange={(e) =>
                  setForm({ ...form, work_location: e.target.value })
                }
              />
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-vacancies">
                Number of Vacancies *
              </label>
              <input
                id="jf-vacancies"
                type="number"
                min={1}
                max={500}
                className="fa-input"
                required
                value={form.vacancies}
                onChange={(e) => setForm({ ...form, vacancies: e.target.value })}
              />
            </div>
          </div>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-exp-label">
                Experience Required (Display Label) *
              </label>
              <input
                id="jf-exp-label"
                type="text"
                className="fa-input"
                required
                placeholder="e.g. 3–6 Years"
                value={form.experience_required}
                onChange={(e) =>
                  setForm({ ...form, experience_required: e.target.value })
                }
              />
            </div>

            <div className="fa-form-row-2">
              <div className="fa-input-group">
                <label className="fa-label" htmlFor="jf-exp-min">
                  Min Exp (Years)
                </label>
                <input
                  id="jf-exp-min"
                  type="number"
                  step="0.5"
                  min={0}
                  className="fa-input"
                  value={form.experience_min_years}
                  onChange={(e) =>
                    setForm({ ...form, experience_min_years: e.target.value })
                  }
                />
              </div>
              <div className="fa-input-group">
                <label className="fa-label" htmlFor="jf-exp-max">
                  Max Exp (Years)
                </label>
                <input
                  id="jf-exp-max"
                  type="number"
                  step="0.5"
                  min={0}
                  className="fa-input"
                  value={form.experience_max_years}
                  onChange={(e) =>
                    setForm({ ...form, experience_max_years: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-edu">
                Educational Qualifications *
              </label>
              <input
                id="jf-edu"
                type="text"
                className="fa-input"
                required
                value={form.education_qualification}
                onChange={(e) =>
                  setForm({ ...form, education_qualification: e.target.value })
                }
              />
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-salary">
                Salary Range (Optional)
              </label>
              <input
                id="jf-salary"
                type="text"
                className="fa-input"
                placeholder="e.g. ₹10–16 LPA / Competitive"
                value={form.salary_range}
                onChange={(e) =>
                  setForm({ ...form, salary_range: e.target.value })
                }
              />
            </div>
          </div>
        </div>

        {/* 2. Full Job Description */}
        <div className="fa-form-card" style={{ marginBottom: 22 }}>
          <h2 className="fa-card-title" style={{ marginBottom: 18 }}>
            2. Complete Job Description
          </h2>

          <div className="fa-input-group">
            <label className="fa-label" htmlFor="jf-about">
              About the Role *
            </label>
            <textarea
              id="jf-about"
              className="fa-textarea"
              required
              style={{ minHeight: 130 }}
              placeholder="Provide the complete role narrative, team mission, and impact..."
              value={form.about_role}
              onChange={(e) => setForm({ ...form, about_role: e.target.value })}
            />
          </div>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-resp">
                Job Responsibilities (one per line)
              </label>
              <textarea
                id="jf-resp"
                className="fa-textarea"
                style={{ minHeight: 130 }}
                placeholder={"Architect scalable backend services\nLead code reviews\nCollaborate with QA"}
                value={form.responsibilitiesText}
                onChange={(e) =>
                  setForm({ ...form, responsibilitiesText: e.target.value })
                }
              />
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-qual">
                Qualifications (one per line)
              </label>
              <textarea
                id="jf-qual"
                className="fa-textarea"
                style={{ minHeight: 130 }}
                placeholder={"B.Tech / B.E. / MCA or equivalent\n3+ years production experience"}
                value={form.qualificationsText}
                onChange={(e) =>
                  setForm({ ...form, qualificationsText: e.target.value })
                }
              />
            </div>
          </div>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-req-skills">
                Required Skills (one per line)
              </label>
              <textarea
                id="jf-req-skills"
                className="fa-textarea"
                style={{ minHeight: 110 }}
                placeholder={"React\nNode.js\nPostgreSQL"}
                value={form.requiredSkillsText}
                onChange={(e) =>
                  setForm({ ...form, requiredSkillsText: e.target.value })
                }
              />
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-pref-skills">
                Preferred Skills (one per line)
              </label>
              <textarea
                id="jf-pref-skills"
                className="fa-textarea"
                style={{ minHeight: 110 }}
                placeholder={"Supabase\nTypeScript\nPlaywright"}
                value={form.preferredSkillsText}
                onChange={(e) =>
                  setForm({ ...form, preferredSkillsText: e.target.value })
                }
              />
            </div>
          </div>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-benefits">
                Benefits &amp; Perks (one per line)
              </label>
              <textarea
                id="jf-benefits"
                className="fa-textarea"
                style={{ minHeight: 100 }}
                placeholder={"Flexible hybrid schedule\nHealth insurance\nCertification sponsorship"}
                value={form.benefitsText}
                onChange={(e) =>
                  setForm({ ...form, benefitsText: e.target.value })
                }
              />
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-add-info">
                Additional Information (Optional)
              </label>
              <textarea
                id="jf-add-info"
                className="fa-textarea"
                style={{ minHeight: 100 }}
                placeholder="Shift timings, interview rounds, or relocation notes..."
                value={form.additional_info}
                onChange={(e) =>
                  setForm({ ...form, additional_info: e.target.value })
                }
              />
            </div>
          </div>
        </div>

        {/* 3. Application Settings & Custom Questions */}
        <div className="fa-form-card" style={{ marginBottom: 24 }}>
          <h2 className="fa-card-title" style={{ marginBottom: 18 }}>
            3. Application Settings &amp; Custom Questions
          </h2>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-deadline">
                Application Deadline
              </label>
              <input
                id="jf-deadline"
                type="date"
                className="fa-input"
                value={form.application_deadline}
                onChange={(e) =>
                  setForm({ ...form, application_deadline: e.target.value })
                }
              />
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-method">
                Application Method
              </label>
              <select
                id="jf-method"
                className="fa-select"
                value={form.application_method}
                onChange={(e) =>
                  setForm({ ...form, application_method: e.target.value })
                }
              >
                <option value="portal">Career Portal Application Form (Recommended)</option>
                <option value="email">Direct Email</option>
              </select>
            </div>
          </div>

          {form.application_method === "email" && (
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="jf-app-email">
                Application Email *
              </label>
              <input
                id="jf-app-email"
                type="email"
                className="fa-input"
                required
                placeholder="careers@flamingoaura.com"
                value={form.application_email}
                onChange={(e) =>
                  setForm({ ...form, application_email: e.target.value })
                }
              />
            </div>
          )}

          {/* Custom Questions Builder */}
          <div style={{ marginTop: 14, paddingTop: 16, borderTop: "1px solid var(--fa-border)" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <span className="fa-label" style={{ marginBottom: 0 }}>
                Custom Application Questions ({questions.length})
              </span>
              <button
                type="button"
                className="fa-btn-ghost"
                style={{ padding: "7px 12px", fontSize: 12 }}
                onClick={addQuestion}
              >
                + Add Question
              </button>
            </div>

            {questions.map((q, idx) => (
              <div
                key={`jq-${idx}`}
                style={{
                  padding: 14,
                  marginBottom: 12,
                  borderRadius: 10,
                  background: "rgba(5, 7, 13, 0.55)",
                  border: "1px solid var(--fa-border)",
                }}
              >
                <div className="fa-form-row-2">
                  <div className="fa-input-group">
                    <label className="fa-label">Question Text</label>
                    <input
                      type="text"
                      className="fa-input"
                      placeholder="e.g. Notice period in days?"
                      value={q.question_text}
                      onChange={(e) => {
                        const next = [...questions];
                        next[idx].question_text = e.target.value;
                        setQuestions(next);
                      }}
                    />
                  </div>
                  <div className="fa-input-group">
                    <label className="fa-label">Input Type</label>
                    <select
                      className="fa-select"
                      value={q.question_type}
                      onChange={(e) => {
                        const next = [...questions];
                        next[idx].question_type = e.target.value;
                        setQuestions(next);
                      }}
                    >
                      <option value="short_text">Short Text</option>
                      <option value="long_text">Paragraph / Long Text</option>
                      <option value="yes_no">Yes / No</option>
                      <option value="number">Number</option>
                      <option value="select">Dropdown (Comma Options)</option>
                    </select>
                  </div>
                </div>

                {q.question_type === "select" && (
                  <div className="fa-input-group">
                    <label className="fa-label">Dropdown Options (comma-separated)</label>
                    <input
                      type="text"
                      className="fa-input"
                      placeholder="Immediate, 15 Days, 30 Days, 60 Days"
                      value={q.optionsText}
                      onChange={(e) => {
                        const next = [...questions];
                        next[idx].optionsText = e.target.value;
                        setQuestions(next);
                      }}
                    />
                  </div>
                )}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                    <input
                      type="checkbox"
                      checked={q.is_required}
                      onChange={(e) => {
                        const next = [...questions];
                        next[idx].is_required = e.target.checked;
                        setQuestions(next);
                      }}
                    />
                    Required Question
                  </label>
                  <button
                    type="button"
                    className="fa-subservice-query fa-subservice-query--danger"
                    onClick={() =>
                      setQuestions((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Publish Actions */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <button
            type="button"
            disabled={saving}
            className="fa-btn-primary"
            onClick={() => handleSave("published")}
          >
            <span>{saving ? "Saving..." : "Publish Job"}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            className="fa-btn-ghost"
            onClick={() => handleSave("draft")}
          >
            <span>Save as Draft</span>
          </button>

          <button
            type="button"
            className="fa-btn-ghost"
            onClick={() => setShowPreview(true)}
          >
            <span>Preview Job</span>
          </button>
        </div>
      </form>

      {/* Live Preview Modal */}
      {showPreview && (
        <div
          className="fa-modal-backdrop"
          onClick={() => setShowPreview(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fa-modal-dialog fa-modal-dialog--wide"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="fa-modal-close"
              onClick={() => setShowPreview(false)}
              aria-label="Close preview"
            >
              <CloseIcon size={18} />
            </button>

            <div className="fa-kicker">Job Preview</div>
            <h2 className="fa-heading" style={{ fontSize: "1.7rem" }}>
              {form.title || "Untitled Position"}
            </h2>
            <p style={{ fontSize: 13.5, color: "var(--fa-cyan)", marginBottom: 16 }}>
              {form.department} · {form.work_location} · {form.work_mode} ·{" "}
              {form.employment_type} · {form.experience_required}
            </p>

            <div className="cp-detail-section">
              <h3>About the Role</h3>
              <p style={{ whiteSpace: "pre-line" }}>{form.about_role || "—"}</p>
            </div>
            {linesToArray(form.responsibilitiesText).length > 0 && (
              <div className="cp-detail-section">
                <h3>Responsibilities</h3>
                <ul className="cp-bullet-list">
                  {linesToArray(form.responsibilitiesText).map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
            {linesToArray(form.requiredSkillsText).length > 0 && (
              <div className="cp-detail-section">
                <h3>Required Skills</h3>
                <div className="cp-skill-tags">
                  {linesToArray(form.requiredSkillsText).map((s, i) => (
                    <span key={i} className="fa-chip">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminJobFormPage;
