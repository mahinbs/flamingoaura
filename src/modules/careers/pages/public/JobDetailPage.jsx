import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Banner from "../../../../app/sections/common/banner";
import banner from "../../../../assets/images/servicesbanner.webp";
import { ArrowRightIcon, EmailIcon } from "../../../../app/elements/BrandIcons";
import { fetchPublishedJobById } from "../../services/careerService";
import { formatDate, isJobExpired } from "../../utils/formatters";
import "../../styles/careers-portal.css";

function renderArrayList(items) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <ul className="cp-bullet-list">
      {items.map((item, idx) => (
        <li key={`item-${idx}`}>{item}</li>
      ))}
    </ul>
  );
}

function JobDetailPage() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetchPublishedJobById(jobId)
      .then((res) => {
        if (!active) return;
        setJob(res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load job details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [jobId]);

  const expired = isJobExpired(job);

  return (
    <>
      <Banner _data={{ img: banner, title: job?.title || "Job Details" }} />

      <section className="fa-section fa-section--navy">
        <div className="cp-wrap">
          <div style={{ marginBottom: 22 }}>
            <Link
              to="/careers"
              className="fa-btn-ghost"
              style={{ padding: "8px 14px", fontSize: 12.5 }}
            >
              ← Back to All Careers
            </Link>
          </div>

          {loading ? (
            <div className="fa-form-card" style={{ textAlign: "center", padding: "48px 20px" }}>
              <div className="fa-kicker">Loading Role</div>
              <p className="fa-card-text">Fetching full job description...</p>
            </div>
          ) : error || !job ? (
            <div className="fa-form-card" style={{ textAlign: "center", padding: "48px 20px" }}>
              <h3 className="fa-card-title">Job Opening Not Available</h3>
              <p className="fa-card-text" style={{ marginBottom: 20 }}>
                {error || "This job posting may have been closed, unpublished, or removed."}
              </p>
              <Link to="/careers" className="fa-btn-primary">
                Browse Open Positions
              </Link>
            </div>
          ) : (
            <div className="cp-detail-grid">
              {/* Left Column: Complete Job Description */}
              <div className="cp-detail-card">
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                  <span className="cp-badge cp-badge--cyan">{job.department}</span>
                  <span className="cp-badge cp-badge--muted">{job.job_code}</span>
                  <span className="cp-badge cp-badge--info">{job.work_mode}</span>
                  {expired && (
                    <span className="cp-badge cp-badge--danger">Deadline Passed</span>
                  )}
                </div>

                <h2 className="fa-heading" style={{ marginBottom: 12 }}>
                  {job.title}
                </h2>
                <p style={{ fontSize: 14, color: "var(--fa-muted)", marginBottom: 24 }}>
                  {job.work_location} · {job.employment_type} · {job.experience_required}
                </p>

                <div className="cp-detail-section">
                  <h3>About the Role</h3>
                  <p style={{ whiteSpace: "pre-line", color: "rgba(245, 247, 250, 0.88)" }}>
                    {job.about_role}
                  </p>
                </div>

                {job.responsibilities?.length > 0 && (
                  <div className="cp-detail-section">
                    <h3>Key Responsibilities</h3>
                    {renderArrayList(job.responsibilities)}
                  </div>
                )}

                {job.required_skills?.length > 0 && (
                  <div className="cp-detail-section">
                    <h3>Required Skills</h3>
                    <div className="cp-skill-tags">
                      {job.required_skills.map((skill, idx) => (
                        <span key={`req-${idx}`} className="fa-chip" style={{ color: "var(--fa-cyan)" }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {job.preferred_skills?.length > 0 && (
                  <div className="cp-detail-section">
                    <h3>Preferred Skills</h3>
                    <div className="cp-skill-tags">
                      {job.preferred_skills.map((skill, idx) => (
                        <span key={`pref-${idx}`} className="fa-chip">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {job.qualifications?.length > 0 && (
                  <div className="cp-detail-section">
                    <h3>Qualifications</h3>
                    {renderArrayList(job.qualifications)}
                  </div>
                )}

                {job.benefits?.length > 0 && (
                  <div className="cp-detail-section">
                    <h3>Benefits &amp; Perks</h3>
                    {renderArrayList(job.benefits)}
                  </div>
                )}

                {job.additional_info && (
                  <div className="cp-detail-section">
                    <h3>Additional Information</h3>
                    <p style={{ whiteSpace: "pre-line", color: "rgba(245, 247, 250, 0.84)" }}>
                      {job.additional_info}
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Employment Details & Apply CTA */}
              <aside className="cp-detail-card" style={{ position: "sticky", top: 96 }}>
                <div className="fa-kicker">Employment Summary</div>
                <h3 className="fa-card-title" style={{ marginBottom: 18 }}>
                  Role Overview
                </h3>

                <dl
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr",
                    gap: 12,
                    margin: "0 0 22px",
                    fontSize: 14,
                  }}
                >
                  <div>
                    <dt style={{ color: "var(--fa-muted)", fontSize: 12 }}>Job ID</dt>
                    <dd style={{ margin: 0, fontWeight: 600 }}>{job.job_code}</dd>
                  </div>
                  <div>
                    <dt style={{ color: "var(--fa-muted)", fontSize: 12 }}>Category / Department</dt>
                    <dd style={{ margin: 0, fontWeight: 600 }}>
                      {job.category} · {job.department}
                    </dd>
                  </div>
                  <div>
                    <dt style={{ color: "var(--fa-muted)", fontSize: 12 }}>Employment Type &amp; Mode</dt>
                    <dd style={{ margin: 0, fontWeight: 600 }}>
                      {job.employment_type} ({job.work_mode})
                    </dd>
                  </div>
                  <div>
                    <dt style={{ color: "var(--fa-muted)", fontSize: 12 }}>Work Location</dt>
                    <dd style={{ margin: 0, fontWeight: 600 }}>{job.work_location}</dd>
                  </div>
                  <div>
                    <dt style={{ color: "var(--fa-muted)", fontSize: 12 }}>Vacancies</dt>
                    <dd style={{ margin: 0, fontWeight: 600 }}>{job.vacancies}</dd>
                  </div>
                  <div>
                    <dt style={{ color: "var(--fa-muted)", fontSize: 12 }}>Experience Required</dt>
                    <dd style={{ margin: 0, fontWeight: 600 }}>{job.experience_required}</dd>
                  </div>
                  <div>
                    <dt style={{ color: "var(--fa-muted)", fontSize: 12 }}>Education</dt>
                    <dd style={{ margin: 0, fontWeight: 600 }}>{job.education_qualification}</dd>
                  </div>
                  {job.salary_range && (
                    <div>
                      <dt style={{ color: "var(--fa-muted)", fontSize: 12 }}>Compensation</dt>
                      <dd style={{ margin: 0, fontWeight: 600 }}>{job.salary_range}</dd>
                    </div>
                  )}
                  <div>
                    <dt style={{ color: "var(--fa-muted)", fontSize: 12 }}>Published On</dt>
                    <dd style={{ margin: 0, fontWeight: 600 }}>{formatDate(job.published_at)}</dd>
                  </div>
                  <div>
                    <dt style={{ color: "var(--fa-muted)", fontSize: 12 }}>Application Deadline</dt>
                    <dd style={{ margin: 0, fontWeight: 600 }}>
                      {job.application_deadline
                        ? formatDate(job.application_deadline)
                        : "Open until filled"}
                    </dd>
                  </div>
                </dl>

                {expired ? (
                  <div className="cp-alert cp-alert--danger">
                    Applications for this position closed on{" "}
                    {formatDate(job.application_deadline)}.
                  </div>
                ) : job.application_method === "email" && job.application_email ? (
                  <a
                    href={`mailto:${job.application_email}?subject=${encodeURIComponent(
                      `Application for ${job.title} (${job.job_code})`
                    )}`}
                    className="fa-btn-primary"
                    style={{ width: "100%", justifyContent: "center" }}
                  >
                    <EmailIcon size={16} />
                    <span>Apply via Email</span>
                  </a>
                ) : (
                  <Link
                    to={`/careers/apply/${job.id}`}
                    className="fa-btn-primary"
                    style={{ width: "100%", justifyContent: "center" }}
                  >
                    <span>Apply Now</span>
                    <ArrowRightIcon size={16} />
                  </Link>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default JobDetailPage;
