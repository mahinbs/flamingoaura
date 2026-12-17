import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Banner from "../../../../app/sections/common/banner";
import banner from "../../../../assets/images/servicesbanner.webp";
import {
  CheckCircleIcon,
  SendIcon,
} from "../../../../app/elements/BrandIcons";
import { UploadCloudIcon } from "../../components/CareerIcons";
import {
  fetchPublicPrivacyPolicy,
  fetchPublishedJobById,
  submitCandidateApplication,
} from "../../services/careerService";
import {
  formatBytes,
  formatDate,
  isJobExpired,
  validatePdfFile,
} from "../../utils/formatters";
import "../../styles/careers-portal.css";

function JobApplyPage() {
  const { jobId } = useParams();

  const [job, setJob] = useState(null);
  const [privacyPolicy, setPrivacyPolicy] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [formValues, setFormValues] = useState({
    fullName: "",
    email: "",
    phone: "",
    currentLocation: "",
    educationalQualification: "",
    experienceYears: "",
    technicalSkills: "",
    linkedinUrl: "",
    portfolioUrl: "",
    consentGiven: false,
  });

  const [questionAnswers, setQuestionAnswers] = useState({});
  const [resumeFile, setResumeFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");

    Promise.all([fetchPublishedJobById(jobId), fetchPublicPrivacyPolicy()])
      .then(([jobData, policyText]) => {
        if (!active) return;
        setJob(jobData);
        setPrivacyPolicy(policyText);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err.message || "Failed to load job application form.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [jobId]);

  const handleFileChange = (file) => {
    if (!file) {
      setResumeFile(null);
      setFileError("");
      return;
    }
    const err = validatePdfFile(file);
    if (err) {
      setResumeFile(null);
      setFileError(err);
      toast.error(err);
      return;
    }
    setFileError("");
    setResumeFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!job || isJobExpired(job)) {
      setSubmitError("This position is no longer accepting applications.");
      return;
    }

    const pdfErr = validatePdfFile(resumeFile);
    if (pdfErr) {
      setFileError(pdfErr);
      toast.error(pdfErr);
      return;
    }

    if (!formValues.consentGiven) {
      toast.error("Please accept the privacy policy consent to apply.");
      return;
    }

    // Validate custom questions
    const formattedAnswers = [];
    for (const q of job.questions || []) {
      const answer = String(questionAnswers[q.id] || "").trim();
      if (q.is_required && !answer) {
        toast.error(`Please answer the required question: "${q.question_text}"`);
        return;
      }
      formattedAnswers.push({
        question_id: q.id,
        question_text: q.question_text,
        answer,
      });
    }

    setSubmitting(true);
    try {
      const result = await submitCandidateApplication({
        jobId: job.id,
        formValues,
        resumeFile,
        customAnswers: formattedAnswers,
      });
      setConfirmation(result);
      toast.success("Application submitted successfully!");
    } catch (err) {
      const msg = err.message || "Could not submit your application.";
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const expired = isJobExpired(job);

  return (
    <>
      <Banner
        _data={{
          img: banner,
          title: job ? `Apply · ${job.title}` : "Job Application",
        }}
      />

      <section className="fa-section fa-section--navy">
        <div className="cp-wrap" style={{ maxWidth: 880 }}>
          <div style={{ marginBottom: 20 }}>
            <Link
              to={job ? `/careers/${job.id}` : "/careers"}
              className="fa-btn-ghost"
              style={{ padding: "8px 14px", fontSize: 12.5 }}
            >
              ← Back to Job Details
            </Link>
          </div>

          {loading ? (
            <div className="fa-form-card" style={{ textAlign: "center", padding: "48px 20px" }}>
              <div className="fa-kicker">Preparing Application</div>
              <p className="fa-card-text">Loading role requirements...</p>
            </div>
          ) : loadError || !job ? (
            <div className="fa-form-card" style={{ textAlign: "center", padding: "48px 20px" }}>
              <h3 className="fa-card-title">Role Not Found</h3>
              <p className="fa-card-text" style={{ marginBottom: 18 }}>
                {loadError || "This job opening is unavailable or has been closed."}
              </p>
              <Link to="/careers" className="fa-btn-primary">
                Browse Open Positions
              </Link>
            </div>
          ) : expired ? (
            <div className="fa-form-card" style={{ textAlign: "center", padding: "48px 20px" }}>
              <span className="cp-badge cp-badge--danger">Deadline Passed</span>
              <h3 className="fa-card-title" style={{ marginTop: 14 }}>
                Applications Closed for {job.title}
              </h3>
              <p className="fa-card-text" style={{ marginBottom: 20 }}>
                The application deadline ({formatDate(job.application_deadline)})
                has passed. Explore other open roles on our Careers page.
              </p>
              <Link to="/careers" className="fa-btn-primary">
                View Active Openings
              </Link>
            </div>
          ) : confirmation ? (
            <div className="fa-form-card" style={{ textAlign: "center", padding: "42px 24px" }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  margin: "0 auto 16px",
                  borderRadius: "50%",
                  background: "rgba(37, 211, 102, 0.14)",
                  border: "1px solid rgba(37, 211, 102, 0.42)",
                  color: "#4ee887",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <CheckCircleIcon size={30} />
              </div>

              <div className="fa-kicker">Application Received</div>
              <h2 className="fa-heading" style={{ fontSize: "2rem" }}>
                Thank You, {formValues.fullName}!
              </h2>
              <p className="fa-lead" style={{ maxWidth: 560, margin: "0 auto 22px" }}>
                Your application for{" "}
                <strong style={{ color: "var(--fa-white)" }}>{job.title}</strong>{" "}
                ({job.job_code}) has been securely recorded along with your PDF resume.
              </p>

              <div
                style={{
                  display: "inline-block",
                  padding: "14px 24px",
                  borderRadius: 12,
                  background: "rgba(99, 188, 203, 0.1)",
                  border: "1px solid rgba(99, 188, 203, 0.38)",
                  marginBottom: 26,
                }}
              >
                <div style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--fa-cyan)" }}>
                  Application Reference ID
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "var(--fa-font-display)", color: "var(--fa-white)" }}>
                  {confirmation.reference_id}
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
                <Link to="/careers" className="fa-btn-primary">
                  Browse More Positions
                </Link>
                <Link to="/" className="fa-btn-ghost">
                  Return to Home
                </Link>
              </div>
            </div>
          ) : (
            <div className="fa-form-card">
              <div style={{ marginBottom: 22 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
                  <span className="cp-badge cp-badge--cyan">{job.department}</span>
                  <span className="cp-badge cp-badge--muted">{job.job_code}</span>
                </div>
                <h2 className="fa-heading" style={{ fontSize: "1.85rem", marginBottom: 6 }}>
                  Apply for {job.title}
                </h2>
                <p className="fa-card-text" style={{ fontSize: 14 }}>
                  {job.work_location} · {job.work_mode} · {job.employment_type}
                </p>
              </div>

              {submitError && (
                <div className="cp-alert cp-alert--danger" style={{ marginBottom: 20 }}>
                  {submitError}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="fa-form-row-2">
                  <div className="fa-input-group">
                    <label className="fa-label" htmlFor="app-full-name">
                      Full Name *
                    </label>
                    <input
                      id="app-full-name"
                      type="text"
                      className="fa-input"
                      required
                      placeholder="Your full name"
                      value={formValues.fullName}
                      onChange={(e) =>
                        setFormValues({ ...formValues, fullName: e.target.value })
                      }
                    />
                  </div>

                  <div className="fa-input-group">
                    <label className="fa-label" htmlFor="app-email">
                      Email Address *
                    </label>
                    <input
                      id="app-email"
                      type="email"
                      className="fa-input"
                      required
                      placeholder="you@example.com"
                      value={formValues.email}
                      onChange={(e) =>
                        setFormValues({ ...formValues, email: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="fa-form-row-2">
                  <div className="fa-input-group">
                    <label className="fa-label" htmlFor="app-phone">
                      Phone Number *
                    </label>
                    <input
                      id="app-phone"
                      type="tel"
                      className="fa-input"
                      required
                      placeholder="+91 98765 43210"
                      value={formValues.phone}
                      onChange={(e) =>
                        setFormValues({ ...formValues, phone: e.target.value })
                      }
                    />
                  </div>

                  <div className="fa-input-group">
                    <label className="fa-label" htmlFor="app-location">
                      Current Location *
                    </label>
                    <input
                      id="app-location"
                      type="text"
                      className="fa-input"
                      required
                      placeholder="City, State / Country"
                      value={formValues.currentLocation}
                      onChange={(e) =>
                        setFormValues({
                          ...formValues,
                          currentLocation: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="fa-form-row-2">
                  <div className="fa-input-group">
                    <label className="fa-label" htmlFor="app-edu">
                      Educational Qualification *
                    </label>
                    <input
                      id="app-edu"
                      type="text"
                      className="fa-input"
                      required
                      placeholder="e.g. B.Tech Computer Science / MBA"
                      value={formValues.educationalQualification}
                      onChange={(e) =>
                        setFormValues({
                          ...formValues,
                          educationalQualification: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="fa-input-group">
                    <label className="fa-label" htmlFor="app-exp">
                      Total Experience *
                    </label>
                    <input
                      id="app-exp"
                      type="text"
                      className="fa-input"
                      required
                      placeholder="e.g. 3.5 Years"
                      value={formValues.experienceYears}
                      onChange={(e) =>
                        setFormValues({
                          ...formValues,
                          experienceYears: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="fa-input-group">
                  <label className="fa-label" htmlFor="app-skills">
                    Technical &amp; Domain Skills *
                  </label>
                  <input
                    id="app-skills"
                    type="text"
                    className="fa-input"
                    required
                    placeholder="e.g. React, Node.js, PostgreSQL, Playwright, SAP FICO"
                    value={formValues.technicalSkills}
                    onChange={(e) =>
                      setFormValues({
                        ...formValues,
                        technicalSkills: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="fa-form-row-2">
                  <div className="fa-input-group">
                    <label className="fa-label" htmlFor="app-linkedin">
                      LinkedIn URL (Optional)
                    </label>
                    <input
                      id="app-linkedin"
                      type="url"
                      className="fa-input"
                      placeholder="https://linkedin.com/in/..."
                      value={formValues.linkedinUrl}
                      onChange={(e) =>
                        setFormValues({
                          ...formValues,
                          linkedinUrl: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="fa-input-group">
                    <label className="fa-label" htmlFor="app-portfolio">
                      Portfolio / GitHub URL (Optional)
                    </label>
                    <input
                      id="app-portfolio"
                      type="url"
                      className="fa-input"
                      placeholder="https://github.com/..."
                      value={formValues.portfolioUrl}
                      onChange={(e) =>
                        setFormValues({
                          ...formValues,
                          portfolioUrl: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                {/* Dynamic Custom Questions Configured by HR */}
                {job.questions?.length > 0 && (
                  <div
                    style={{
                      marginTop: 10,
                      marginBottom: 18,
                      paddingTop: 16,
                      borderTop: "1px solid var(--fa-border)",
                    }}
                  >
                    <div className="fa-kicker" style={{ marginBottom: 14 }}>
                      Role-Specific Questions
                    </div>

                    {job.questions.map((q) => (
                      <div key={q.id} className="fa-input-group">
                        <label className="fa-label" htmlFor={`q-${q.id}`}>
                          {q.question_text} {q.is_required ? "*" : ""}
                        </label>

                        {q.question_type === "long_text" ? (
                          <textarea
                            id={`q-${q.id}`}
                            className="fa-textarea"
                            required={q.is_required}
                            style={{ minHeight: 90 }}
                            value={questionAnswers[q.id] || ""}
                            onChange={(e) =>
                              setQuestionAnswers({
                                ...questionAnswers,
                                [q.id]: e.target.value,
                              })
                            }
                          />
                        ) : q.question_type === "yes_no" ? (
                          <select
                            id={`q-${q.id}`}
                            className="fa-select"
                            required={q.is_required}
                            value={questionAnswers[q.id] || ""}
                            onChange={(e) =>
                              setQuestionAnswers({
                                ...questionAnswers,
                                [q.id]: e.target.value,
                              })
                            }
                          >
                            <option value="">Select...</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        ) : q.question_type === "select" &&
                          Array.isArray(q.options) &&
                          q.options.length > 0 ? (
                          <select
                            id={`q-${q.id}`}
                            className="fa-select"
                            required={q.is_required}
                            value={questionAnswers[q.id] || ""}
                            onChange={(e) =>
                              setQuestionAnswers({
                                ...questionAnswers,
                                [q.id]: e.target.value,
                              })
                            }
                          >
                            <option value="">Select an option...</option>
                            {q.options.map((opt, i) => (
                              <option key={`${q.id}-opt-${i}`} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            id={`q-${q.id}`}
                            type={q.question_type === "number" ? "number" : "text"}
                            className="fa-input"
                            required={q.is_required}
                            value={questionAnswers[q.id] || ""}
                            onChange={(e) =>
                              setQuestionAnswers({
                                ...questionAnswers,
                                [q.id]: e.target.value,
                              })
                            }
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Resume PDF Upload (Max 2 MB) */}
                <div className="fa-input-group">
                  <label className="fa-label" htmlFor="app-resume-input">
                    Resume Upload (PDF only, Maximum 2 MB) *
                  </label>

                  <label htmlFor="app-resume-input" className="cp-dropzone" style={{ display: "block" }}>
                    <input
                      id="app-resume-input"
                      type="file"
                      accept="application/pdf,.pdf"
                      style={{ display: "none" }}
                      onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                    />
                    <div style={{ color: "var(--fa-cyan)", marginBottom: 8 }}>
                      <UploadCloudIcon size={28} />
                    </div>
                    {resumeFile ? (
                      <div>
                        <strong style={{ color: "var(--fa-white)", display: "block" }}>
                          {resumeFile.name}
                        </strong>
                        <span style={{ fontSize: 13, color: "#4ee887" }}>
                          Ready to upload · {formatBytes(resumeFile.size)}
                        </span>
                      </div>
                    ) : (
                      <div>
                        <strong style={{ color: "var(--fa-white)", display: "block" }}>
                          Click to select your Resume PDF
                        </strong>
                        <span style={{ fontSize: 12.5, color: "var(--fa-muted)" }}>
                          Accepted format: .pdf · Maximum file size: 2 MB
                        </span>
                      </div>
                    )}
                  </label>

                  {fileError && (
                    <small style={{ color: "#ff77ad", display: "block", marginTop: 6 }}>
                      {fileError}
                    </small>
                  )}
                </div>

                {/* Privacy Consent */}
                <div className="fa-input-group">
                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      cursor: "pointer",
                      fontSize: 13.5,
                      lineHeight: 1.55,
                      color: "rgba(245, 247, 250, 0.85)",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={formValues.consentGiven}
                      onChange={(e) =>
                        setFormValues({
                          ...formValues,
                          consentGiven: e.target.checked,
                        })
                      }
                      style={{ marginTop: 4 }}
                      required
                    />
                    <span>{privacyPolicy}</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="fa-btn-primary"
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  <SendIcon size={16} />
                  <span>
                    {submitting
                      ? "Uploading Resume & Submitting..."
                      : "Submit Application"}
                  </span>
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default JobApplyPage;
