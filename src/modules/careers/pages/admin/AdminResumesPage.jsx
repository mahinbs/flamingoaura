import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CloseIcon } from "../../../../app/elements/BrandIcons";
import { DownloadIcon, TrashIcon } from "../../components/CareerIcons";
import {
  deleteResumesSafely,
  fetchAdminDashboardData,
  fetchAdminResumes,
  fetchAllJobsLight,
  getSignedResumeUrl,
} from "../../services/adminCareerService";
import {
  APPLICATION_STATUSES,
  formatBytes,
  formatDateTime,
  getStatusBadgeClass,
} from "../../utils/formatters";

function AdminResumesPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [jobId, setJobId] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [jobsList, setJobsList] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [storageStats, setStorageStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmState, setConfirmState] = useState(null); // { rows: [], reason: "" }
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchAllJobsLight()
      .then(setJobsList)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 320);
    return () => clearTimeout(t);
  }, [search]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [resumesRes, dashRes] = await Promise.all([
        fetchAdminResumes({
          search: debouncedSearch,
          jobId,
          status,
          page,
          pageSize,
        }),
        fetchAdminDashboardData(),
      ]);
      setResumes(resumesRes.resumes);
      setTotalCount(resumesRes.totalCount);
      setStorageStats(dashRes.stats);
      setSelectedIds([]);
    } catch (err) {
      toast.error(err.message || "Failed to load resumes.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, jobId, status, page, pageSize]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleViewOrDownload = async (row, download = false) => {
    try {
      const signedUrl = await getSignedResumeUrl(
        row.storage_path,
        download ? row.original_filename : null
      );
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleSelect = (row) => {
    if (row.application?.status === "Selected") {
      toast.error("Resumes for 'Selected' candidates are protected from deletion.");
      return;
    }
    setSelectedIds((prev) =>
      prev.includes(row.id) ? prev.filter((id) => id !== row.id) : [...prev, row.id]
    );
  };

  const toggleSelectAllDeletable = () => {
    const deletableIds = resumes
      .filter((r) => r.application?.status !== "Selected")
      .map((r) => r.id);
    if (selectedIds.length === deletableIds.length && deletableIds.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(deletableIds);
    }
  };

  const openDeleteConfirmation = (rows) => {
    const blocked = rows.filter((r) => r.application?.status === "Selected");
    if (blocked.length > 0) {
      toast.error("Cannot delete resumes belonging to Selected candidates.");
      return;
    }
    if (rows.length === 0) return;
    setConfirmState({
      rows,
      reason:
        status === "Rejected" || status === "Withdrawn"
          ? `Retention cleanup (${status} candidate)`
          : "Administrator storage cleanup",
    });
  };

  const handleConfirmDelete = async () => {
    if (!confirmState) return;
    setDeleting(true);
    try {
      const res = await deleteResumesSafely(
        confirmState.rows,
        confirmState.reason
      );
      toast.success(
        `Safely deleted ${res?.deleted_count || confirmState.rows.length} resume PDF(s) from Storage and updated metadata.`
      );
      setConfirmState(null);
      loadData();
    } catch (err) {
      toast.error(err.message || "Resume deletion failed.");
    } finally {
      setDeleting(false);
    }
  };

  const usedBytes = Number(storageStats?.storage_used_bytes || 0);
  const limitBytes = Number(storageStats?.storage_limit_bytes || 500 * 1024 * 1024);
  const remainingBytes = Math.max(0, limitBytes - usedBytes);
  const usagePct = limitBytes > 0 ? Math.min(100, (usedBytes / limitBytes) * 100) : 0;
  const thresholdPct = Number(storageStats?.warning_threshold_pct || 80);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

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
          <div className="fa-kicker">Private Bucket Monitor</div>
          <h1 className="fa-heading" style={{ fontSize: "1.9rem", margin: 0 }}>
            Resume &amp; Storage Management
          </h1>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <button
            type="button"
            className="fa-btn-ghost"
            style={{ padding: "8px 14px", fontSize: 12 }}
            onClick={() => {
              setStatus("Rejected");
              setPage(1);
            }}
          >
            Review Rejected Resumes
          </button>
          <button
            type="button"
            className="fa-btn-ghost"
            style={{ padding: "8px 14px", fontSize: 12 }}
            onClick={() => {
              setStatus("Withdrawn");
              setPage(1);
            }}
          >
            Review Withdrawn Resumes
          </button>
          {selectedIds.length > 0 && (
            <button
              type="button"
              className="fa-btn-primary"
              style={{ padding: "8px 16px", fontSize: 12 }}
              onClick={() =>
                openDeleteConfirmation(
                  resumes.filter((r) => selectedIds.includes(r.id))
                )
              }
            >
              <TrashIcon size={14} />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Storage Monitor */}
      <div className="fa-form-card" style={{ marginBottom: 22 }}>
        <div className="cp-kpi-grid" style={{ marginBottom: 12 }}>
          <div className="cp-kpi-card">
            <div className="cp-kpi-label">Total Storage Used</div>
            <div className="cp-kpi-value">{formatBytes(usedBytes)}</div>
          </div>
          <div className="cp-kpi-card">
            <div className="cp-kpi-label">Remaining Storage</div>
            <div className="cp-kpi-value">{formatBytes(remainingBytes)}</div>
          </div>
          <div className="cp-kpi-card">
            <div className="cp-kpi-label">Stored Resumes</div>
            <div className="cp-kpi-value">
              {storageStats?.stored_resumes_count || 0}
            </div>
          </div>
          <div className="cp-kpi-card">
            <div className="cp-kpi-label">Average Resume Size</div>
            <div className="cp-kpi-value">
              {formatBytes(storageStats?.avg_resume_bytes || 0)}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 13,
            color: "var(--fa-muted)",
          }}
        >
          <span>Free-Tier Quota: {formatBytes(limitBytes)}</span>
          <strong style={{ color: usagePct >= thresholdPct ? "#ff77ad" : "var(--fa-cyan)" }}>
            {usagePct.toFixed(1)}% Used
          </strong>
        </div>

        <div className="cp-storage-bar-bg">
          <div
            className={`cp-storage-bar-fill ${
              usagePct >= thresholdPct ? "is-warning" : ""
            }`}
            style={{ width: `${usagePct}%` }}
          />
        </div>

        {usagePct >= thresholdPct && (
          <div className="cp-alert cp-alert--warning" style={{ marginTop: 10 }}>
            <strong>80%+ Capacity Warning:</strong> Resume storage has reached{" "}
            {usagePct.toFixed(1)}% of your configured limit. Please review
            Rejected or Withdrawn candidates&apos; resumes for administrator-approved
            cleanup. Selected candidates&apos; resumes are automatically protected.
          </div>
        )}
      </div>

      {/* Filters */}
      <div
        className="cp-filter-grid"
        style={{ gridTemplateColumns: "1.4fr 1fr 1fr 0.7fr" }}
      >
        <div>
          <label className="fa-label">Search Candidate</label>
          <input
            type="search"
            className="fa-input"
            placeholder="Search by candidate name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div>
          <label className="fa-label">Filter by Job</label>
          <select
            className="fa-select"
            value={jobId}
            onChange={(e) => {
              setJobId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Jobs</option>
            {jobsList.map((j) => (
              <option key={j.id} value={j.id}>
                {j.job_code} · {j.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="fa-label">Application Status</label>
          <select
            className="fa-select"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            {APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="fa-label">Per Page</label>
          <select
            className="fa-select"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
          >
            <option value={25}>25 rows</option>
            <option value={50}>50 rows</option>
          </select>
        </div>
      </div>

      {/* Resumes Table */}
      <div className="cp-table-card">
        <div className="cp-table-scroll">
          <table className="cp-table">
            <thead>
              <tr>
                <th style={{ width: 42 }}>
                  <input
                    type="checkbox"
                    aria-label="Select all deletable resumes"
                    checked={
                      resumes.filter((r) => r.application?.status !== "Selected")
                        .length > 0 &&
                      selectedIds.length ===
                        resumes.filter((r) => r.application?.status !== "Selected")
                          .length
                    }
                    onChange={toggleSelectAllDeletable}
                  />
                </th>
                <th>Candidate</th>
                <th>Job &amp; App Status</th>
                <th>PDF File</th>
                <th>Size</th>
                <th>Uploaded Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 32 }}>
                    Loading resume metadata...
                  </td>
                </tr>
              ) : resumes.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 32, color: "var(--fa-muted)" }}>
                    No stored resumes match your filters.
                  </td>
                </tr>
              ) : (
                resumes.map((row) => {
                  const isSelectedCandidate =
                    row.application?.status === "Selected";
                  return (
                    <tr key={row.id}>
                      <td>
                        <input
                          type="checkbox"
                          disabled={isSelectedCandidate}
                          checked={selectedIds.includes(row.id)}
                          onChange={() => toggleSelect(row)}
                          title={
                            isSelectedCandidate
                              ? "Protected: Selected candidate"
                              : "Select for deletion"
                          }
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {row.candidate?.full_name || "Unknown"}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                          {row.candidate?.email}
                        </div>
                      </td>
                      <td>
                        <div>{row.application?.job?.title || "—"}</div>
                        {row.application?.status && (
                          <span
                            className={`cp-badge ${getStatusBadgeClass(
                              row.application.status
                            )}`}
                            style={{ marginTop: 4 }}
                          >
                            {row.application.status}
                          </span>
                        )}
                      </td>
                      <td style={{ fontSize: 12.5 }}>{row.original_filename}</td>
                      <td>{formatBytes(row.file_size_bytes)}</td>
                      <td style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                        {formatDateTime(row.uploaded_at)}
                      </td>
                      <td>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          <button
                            type="button"
                            className="fa-subservice-query"
                            onClick={() => handleViewOrDownload(row, false)}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            className="fa-subservice-query"
                            onClick={() => handleViewOrDownload(row, true)}
                          >
                            <DownloadIcon size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isSelectedCandidate}
                            className="fa-subservice-query fa-subservice-query--danger"
                            style={
                              isSelectedCandidate
                                ? { opacity: 0.4, cursor: "not-allowed" }
                                : undefined
                            }
                            onClick={() => openDeleteConfirmation([row])}
                            title={
                              isSelectedCandidate
                                ? "Selected candidates' resumes cannot be auto-deleted"
                                : "Delete resume PDF"
                            }
                          >
                            <TrashIcon size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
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

      {/* Explicit Deletion Confirmation Dialog */}
      {confirmState && (
        <div
          className="fa-modal-backdrop"
          onClick={() => !deleting && setConfirmState(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="fa-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="fa-modal-close"
              disabled={deleting}
              onClick={() => setConfirmState(null)}
              aria-label="Cancel deletion"
            >
              <CloseIcon size={18} />
            </button>

            <div className="fa-kicker">Confirm Resume Deletion</div>
            <h3 className="fa-heading" style={{ fontSize: "1.55rem" }}>
              Delete {confirmState.rows.length} Resume PDF(s)?
            </h3>
            <p className="fa-card-text" style={{ marginBottom: 14 }}>
              This will permanently remove the PDF file(s) from private Supabase
              Storage and log the action to the audit trail. Candidate profiles
              and application history will be preserved.
            </p>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="del-reason">
                Audit Log Reason
              </label>
              <input
                id="del-reason"
                type="text"
                className="fa-input"
                value={confirmState.reason}
                onChange={(e) =>
                  setConfirmState({ ...confirmState, reason: e.target.value })
                }
              />
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              <button
                type="button"
                disabled={deleting}
                className="fa-btn-primary"
                onClick={handleConfirmDelete}
              >
                {deleting ? "Deleting from Storage..." : "Confirm Permanent Delete"}
              </button>
              <button
                type="button"
                disabled={deleting}
                className="fa-btn-ghost"
                onClick={() => setConfirmState(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminResumesPage;
