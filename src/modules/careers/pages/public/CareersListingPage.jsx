import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Banner from "../../../../app/sections/common/banner";
import banner from "../../../../assets/images/servicesbanner.webp";
import {
  ArrowRightIcon,
  LocationIcon,
  SparklesIcon,
} from "../../../../app/elements/BrandIcons";
import { BriefcaseIcon } from "../../components/CareerIcons";
import { fetchPublishedJobs } from "../../services/careerService";
import {
  EMPLOYMENT_TYPES,
  formatDate,
} from "../../utils/formatters";
import "../../styles/careers-portal.css";

const PAGE_SIZE = 8;

function CareersListingPage() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [experienceBucket, setExperienceBucket] = useState("");
  const [page, setPage] = useState(1);

  const [jobs, setJobs] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [facets, setFacets] = useState({ departments: [], locations: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notConfigured, setNotConfigured] = useState(false);

  // Debounce search input to minimize database queries
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 320);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetchPublishedJobs({
      search: debouncedSearch,
      department,
      location,
      employmentType,
      experienceBucket,
      page,
      pageSize: PAGE_SIZE,
    })
      .then((res) => {
        if (!active) return;
        setJobs(res.jobs);
        setTotalCount(res.totalCount);
        setFacets(res.facets);
        setNotConfigured(Boolean(res.notConfigured));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load open positions.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    debouncedSearch,
    department,
    location,
    employmentType,
    experienceBucket,
    page,
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setDepartment("");
    setLocation("");
    setEmploymentType("");
    setExperienceBucket("");
    setPage(1);
  };

  return (
    <>
      <Banner _data={{ img: banner, title: "Careers" }} />

      <section className="fa-section fa-section--navy" aria-label="Open Positions">
        <div className="cp-wrap">
          <div className="fa-section-head fa-section-head--center">
            <div className="fa-kicker">
              <SparklesIcon size={14} />
              <span>Join Flamingoaura Private Limited</span>
            </div>
            <h2 className="fa-heading">
              Explore Open{" "}
              <span className="fa-hl" style={{ fontSize: "1.08em" }}>
                Careers
              </span>
            </h2>
            <p className="fa-lead">
              Discover live opportunities across AI Voice, Web &amp; Mobile
              Engineering, SAP &amp; Oracle ERP, QA Automation, Healthcare RCM,
              and Operations.
            </p>
          </div>

          {notConfigured && (
            <div className="cp-alert cp-alert--warning" style={{ marginBottom: 24 }}>
              <strong>Career Portal Backend Pending Configuration:</strong>{" "}
              Connect your Supabase project by setting{" "}
              <code>REACT_APP_SUPABASE_URL</code> and{" "}
              <code>REACT_APP_SUPABASE_ANON_KEY</code> in <code>.env.local</code>{" "}
              and running the SQL migrations in <code>supabase/migrations/</code>.
            </div>
          )}

          {/* Search & Multi-Facet Filter Bar */}
          <div className="cp-filter-grid" role="search" aria-label="Filter open jobs">
            <div>
              <label className="fa-label" htmlFor="cp-search-title">
                Search Role
              </label>
              <input
                id="cp-search-title"
                type="search"
                className="fa-input"
                placeholder="Search by job title, code, or skill..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <div>
              <label className="fa-label" htmlFor="cp-filter-dept">
                Department
              </label>
              <select
                id="cp-filter-dept"
                className="fa-select"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Departments</option>
                {facets.departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="fa-label" htmlFor="cp-filter-loc">
                Location
              </label>
              <select
                id="cp-filter-loc"
                className="fa-select"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Locations</option>
                {facets.locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="fa-label" htmlFor="cp-filter-type">
                Employment Type
              </label>
              <select
                id="cp-filter-type"
                className="fa-select"
                value={employmentType}
                onChange={(e) => {
                  setEmploymentType(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Types</option>
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="fa-label" htmlFor="cp-filter-exp">
                Experience
              </label>
              <select
                id="cp-filter-exp"
                className="fa-select"
                value={experienceBucket}
                onChange={(e) => {
                  setExperienceBucket(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Any Experience</option>
                <option value="fresher">Entry / 0–1 Years</option>
                <option value="mid">Mid-Level / 2–5 Years</option>
                <option value="senior">Senior / 5+ Years</option>
              </select>
            </div>
          </div>

          {/* Results Summary Bar */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div style={{ fontSize: 14, color: "var(--fa-muted)" }}>
              {loading
                ? "Loading open positions..."
                : `Showing ${jobs.length} of ${totalCount} published ${
                    totalCount === 1 ? "vacancy" : "vacancies"
                  }`}
            </div>

            {(searchInput || department || location || employmentType || experienceBucket) && (
              <button
                type="button"
                className="fa-btn-ghost"
                style={{ padding: "8px 14px", fontSize: 12 }}
                onClick={handleResetFilters}
              >
                Clear Filters
              </button>
            )}
          </div>

          {error && (
            <div className="cp-alert cp-alert--danger" style={{ marginBottom: 20 }}>
              {error}
            </div>
          )}

          {loading ? (
            <div className="fa-form-card" style={{ textAlign: "center", padding: "48px 20px" }}>
              <div className="fa-kicker">Fetching Live Roles</div>
              <p className="fa-card-text">Loading active vacancies from database...</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="fa-form-card" style={{ textAlign: "center", padding: "48px 20px" }}>
              <BriefcaseIcon size={32} />
              <h3 className="fa-card-title" style={{ marginTop: 14 }}>
                No Active Openings Found
              </h3>
              <p className="fa-card-text" style={{ maxWidth: 520, margin: "0 auto 18px" }}>
                {notConfigured
                  ? "Configure Supabase credentials to display live published job openings."
                  : "There are currently no published vacancies matching your search criteria. Check back soon or adjust your filters."}
              </p>
              {(searchInput || department || location || employmentType || experienceBucket) && (
                <button
                  type="button"
                  className="fa-btn-primary"
                  onClick={handleResetFilters}
                >
                  Show All Openings
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="cp-jobs-grid">
                {jobs.map((job) => (
                  <article key={job.id} className="cp-job-card fa-spotlight-card">
                    <div>
                      <div className="cp-job-card-head">
                        <span className="cp-badge cp-badge--cyan">
                          {job.department}
                        </span>
                        <span className="cp-badge cp-badge--muted">
                          {job.job_code}
                        </span>
                      </div>

                      <h3 className="fa-card-title" style={{ fontSize: 21, marginBottom: 8 }}>
                        <Link
                          to={`/careers/${job.id}`}
                          style={{ color: "inherit", textDecoration: "none" }}
                        >
                          {job.title}
                        </Link>
                      </h3>

                      <div className="cp-job-meta">
                        <span className="fa-chip" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                          <LocationIcon size={12} /> {job.work_location}
                        </span>
                        <span className="fa-chip">{job.work_mode}</span>
                        <span className="fa-chip">{job.employment_type}</span>
                        <span className="fa-chip">{job.experience_required}</span>
                        <span className="fa-chip">
                          {job.vacancies} {job.vacancies === 1 ? "Vacancy" : "Vacancies"}
                        </span>
                      </div>

                      <p
                        className="fa-card-text"
                        style={{
                          fontSize: 14.5,
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {job.about_role}
                      </p>
                    </div>

                    <div>
                      <div className="cp-job-dates" style={{ marginBottom: 14 }}>
                        <span>Published: {formatDate(job.published_at)}</span>
                        <span>
                          Deadline:{" "}
                          {job.application_deadline
                            ? formatDate(job.application_deadline)
                            : "Open until filled"}
                        </span>
                      </div>

                      <div className="cp-job-actions">
                        <Link
                          to={`/careers/${job.id}`}
                          className="fa-btn-ghost"
                          style={{ padding: "10px 16px", fontSize: 12.5 }}
                        >
                          <span>View Description</span>
                        </Link>
                        <Link
                          to={`/careers/apply/${job.id}`}
                          className="fa-btn-primary"
                          style={{ padding: "10px 18px", fontSize: 12.5 }}
                        >
                          <span>Apply Now</span>
                          <ArrowRightIcon size={14} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="cp-pagination">
                  <span style={{ fontSize: 13.5, color: "var(--fa-muted)" }}>
                    Page {page} of {totalPages}
                  </span>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      type="button"
                      className="fa-btn-ghost"
                      disabled={page <= 1}
                      style={{ padding: "8px 16px", fontSize: 12.5 }}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      className="fa-btn-ghost"
                      disabled={page >= totalPages}
                      style={{ padding: "8px 16px", fontSize: 12.5 }}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default CareersListingPage;
