import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  deleteAdminJob,
  duplicateAdminJob,
  fetchAdminJobs,
  updateAdminJobStatus,
} from "../../services/adminCareerService";
import { PlusIcon } from "../../components/CareerIcons";
import {
  formatDate,
  getStatusBadgeClass,
  JOB_STATUSES,
} from "../../utils/formatters";

const PAGE_SIZE = 25;

function AdminJobsPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [jobs, setJobs] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminJobs({
        search: debouncedSearch,
        status: statusFilter,
        page,
        pageSize: PAGE_SIZE,
      });
      setJobs(res.jobs);
      setTotalCount(res.totalCount);
    } catch (err) {
      toast.error(err.message || "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleStatusChange = async (jobId, nextStatus) => {
    setBusyId(jobId);
    try {
      await updateAdminJobStatus(jobId, nextStatus);
      toast.success(`Job status updated to ${nextStatus}.`);
      loadJobs();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (jobId) => {
    setBusyId(jobId);
    try {
      await duplicateAdminJob(jobId);
      toast.success("Job duplicated as Draft.");
      loadJobs();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (job) => {
    if (
      !window.confirm(
        `Delete job "${job.title}" (${job.job_code})? This will also delete its associated applications.`
      )
    ) {
      return;
    }
    setBusyId(job.id);
    try {
      await deleteAdminJob(job.id);
      toast.success("Job deleted.");
      loadJobs();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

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
          <div className="fa-kicker">Vacancy Management</div>
          <h1 className="fa-heading" style={{ fontSize: "1.9rem", margin: 0 }}>
            Job Openings ({totalCount})
          </h1>
        </div>
        <Link to="/admin/jobs/create" className="fa-btn-primary">
          <PlusIcon size={16} />
          <span>Add New Job</span>
        </Link>
      </div>

      {/* Filters */}
      <div
        className="fa-form-card"
        style={{
          padding: 16,
          marginBottom: 20,
          display: "grid",
          gridTemplateColumns: "minmax(220px, 1.5fr) minmax(180px, 0.7fr)",
          gap: 12,
        }}
      >
        <input
          type="search"
          className="fa-input"
          placeholder="Search by job title, code, department, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="fa-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          {JOB_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="cp-table-card">
        <div className="cp-table-scroll">
          <table className="cp-table">
            <thead>
              <tr>
                <th>Job ID / Title</th>
                <th>Department &amp; Mode</th>
                <th>Vacancies</th>
                <th>Deadline</th>
                <th>Apps</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 32 }}>
                    Loading jobs...
                  </td>
                </tr>
              ) : jobs.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 32, color: "var(--fa-muted)" }}>
                    No job openings found. Click &ldquo;Add New Job&rdquo; to create your first vacancy.
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: "var(--fa-white)" }}>
                        {job.title}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--fa-cyan)" }}>
                        {job.job_code} · {job.work_location}
                      </div>
                    </td>
                    <td>
                      <div>{job.department}</div>
                      <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                        {job.employment_type} · {job.work_mode}
                      </div>
                    </td>
                    <td>{job.vacancies}</td>
                    <td style={{ fontSize: 12.5 }}>
                      {job.application_deadline
                        ? formatDate(job.application_deadline)
                        : "Open"}
                    </td>
                    <td>
                      <Link
                        to={`/admin/applications?job=${job.id}`}
                        style={{ color: "var(--fa-cyan)", fontWeight: 600 }}
                      >
                        {job.application_count}
                      </Link>
                    </td>
                    <td>
                      <span className={`cp-badge ${getStatusBadgeClass(job.status)}`}>
                        {job.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        <Link
                          to={`/admin/jobs/edit/${job.id}`}
                          className="fa-subservice-query"
                          style={{ textDecoration: "none" }}
                        >
                          Edit
                        </Link>

                        {job.status !== "published" ? (
                          <button
                            type="button"
                            disabled={busyId === job.id}
                            className="fa-subservice-query"
                            onClick={() => handleStatusChange(job.id, "published")}
                          >
                            {job.status === "closed" ? "Reopen & Publish" : "Publish"}
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={busyId === job.id}
                              className="fa-subservice-query"
                              onClick={() => handleStatusChange(job.id, "unpublished")}
                            >
                              Unpublish
                            </button>
                            <button
                              type="button"
                              disabled={busyId === job.id}
                              className="fa-subservice-query"
                              onClick={() => handleStatusChange(job.id, "closed")}
                            >
                              Close
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          disabled={busyId === job.id}
                          className="fa-subservice-query"
                          onClick={() => handleDuplicate(job.id)}
                        >
                          Duplicate
                        </button>

                        <button
                          type="button"
                          disabled={busyId === job.id}
                          className="fa-subservice-query fa-subservice-query--danger"
                          onClick={() => handleDelete(job)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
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
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="fa-btn-ghost"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminJobsPage;
