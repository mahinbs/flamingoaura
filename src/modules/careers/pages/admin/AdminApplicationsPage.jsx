import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { CloseIcon } from "../../../../app/elements/BrandIcons";
import { DownloadIcon } from "../../components/CareerIcons";
import {
  addApplicationNote,
  exportApplicationsToExcel,
  fetchAdminApplications,
  fetchAllJobsLight,
  fetchApplicationHistoryAndNotes,
  getSignedResumeUrl,
  updateApplicationStatus,
} from "../../services/adminCareerService";
import {
  APPLICATION_STATUSES,
  formatBytes,
  formatDateTime,
  getStatusBadgeClass,
} from "../../utils/formatters";

function AdminApplicationsPage() {
  const [searchParams] = useSearchParams();
  const initialJobId = searchParams.get("job") || "";

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [jobId, setJobId] = useState(initialJobId);
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [jobsList, setJobsList] = useState([]);
  const [applications, setApplications] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [selectedApp, setSelectedApp] = useState(null);
  const [detailData, setDetailData] = useState({ history: [], notes: [] });
  const [detailLoading, setDetailLoading] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [statusReason, setStatusReason] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [savingAction, setSavingAction] = useState(false);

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

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminApplications({
        search: debouncedSearch,
        jobId,
        status,
        dateFrom,
        dateTo,
        page,
        pageSize,
      });
      setApplications(res.applications);
      setTotalCount(res.totalCount);
    } catch (err) {
      toast.error(err.message || "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, jobId, status, dateFrom, dateTo, page, pageSize]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const openDetailModal = async (app) => {
    setSelectedApp(app);
    setNewStatus(app.status);
    setStatusReason("");
    setNoteInput("");
    setDetailLoading(true);
    try {
      const details = await fetchApplicationHistoryAndNotes(app.id);
      setDetailData(details);
    } catch (err) {
      toast.error(err.message || "Failed to load application history.");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedApp || !newStatus) return;
    setSavingAction(true);
    try {
      await updateApplicationStatus(selectedApp.id, newStatus, statusReason);
      toast.success(`Status updated to ${newStatus}.`);
      const updated = await fetchApplicationHistoryAndNotes(selectedApp.id);
      setDetailData(updated);
      setSelectedApp((prev) => (prev ? { ...prev, status: newStatus } : prev));
      setStatusReason("");
      loadApplications();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingAction(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!selectedApp || !noteInput.trim()) return;
    setSavingAction(true);
    try {
      const saved = await addApplicationNote(selectedApp.id, noteInput);
      setDetailData((prev) => ({
        ...prev,
        notes: [saved, ...prev.notes],
      }));
      setNoteInput("");
      toast.success("HR note added.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingAction(false);
    }
  };

  const handleOpenResume = async (resume, download = false) => {
    if (!resume?.storage_path || resume.is_deleted) {
      toast.error("Resume PDF is not available (deleted or missing).");
      return;
    }
    try {
      const signedUrl = await getSignedResumeUrl(
        resume.storage_path,
        download ? resume.original_filename : null
      );
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err.message || "Unable to generate signed URL.");
    }
  };

  const handleExportExcel = async () => {
    try {
      await exportApplicationsToExcel(applications);
      toast.success("Exported current applications page to Excel (.xls).");
    } catch (err) {
      toast.error(err.message);
    }
  };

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
          <div className="fa-kicker">Applicant Tracking</div>
          <h1 className="fa-heading" style={{ fontSize: "1.9rem", margin: 0 }}>
            Applications ({totalCount})
          </h1>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <select
            className="fa-select"
            style={{ width: "auto", padding: "8px 12px", fontSize: 13 }}
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            aria-label="Records per page"
          >
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
          </select>

          <button
            type="button"
            className="fa-btn-ghost"
            style={{ padding: "9px 15px", fontSize: 12.5 }}
            onClick={handleExportExcel}
          >
            <DownloadIcon size={15} />
            <span>Export Records (.xls)</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        className="cp-filter-grid"
        style={{ gridTemplateColumns: "1.3fr 1fr 1fr 0.8fr 0.8fr" }}
      >
        <div>
          <label className="fa-label">Search Candidate / Ref ID</label>
          <input
            type="search"
            className="fa-input"
            placeholder="Name, email, phone, or APP-..."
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
          <label className="fa-label">From Date</label>
          <input
            type="date"
            className="fa-input"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div>
          <label className="fa-label">To Date</label>
          <input
            type="date"
            className="fa-input"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* Applications Table */}
      <div className="cp-table-card">
        <div className="cp-table-scroll">
          <table className="cp-table">
            <thead>
              <tr>
                <th>Ref ID / Applied</th>
                <th>Candidate</th>
                <th>Job Applied</th>
                <th>Experience &amp; Edu</th>
                <th>Resume</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 32 }}>
                    Loading applications...
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 32, color: "var(--fa-muted)" }}>
                    No applications match the selected filters.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: "var(--fa-cyan)" }}>
                        {app.reference_id}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                        {formatDateTime(app.applied_at)}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{app.candidate?.full_name}</div>
                      <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                        {app.candidate?.email} · {app.candidate?.phone}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{app.job?.title}</div>
                      <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                        {app.job?.job_code}
                      </div>
                    </td>
                    <td>
                      <div>{app.candidate?.experience_years}</div>
                      <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                        {app.candidate?.current_location}
                      </div>
                    </td>
                    <td>
                      {app.resume && !app.resume.is_deleted ? (
                        <button
                          type="button"
                          className="fa-subservice-query"
                          onClick={() => handleOpenResume(app.resume, false)}
                        >
                          View PDF ({formatBytes(app.resume.file_size_bytes)})
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                          Deleted / None
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`cp-badge ${getStatusBadgeClass(app.status)}`}>
                        {app.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="fa-subservice-query"
                        onClick={() => openDetailModal(app)}
                      >
                        Inspect / Update
                      </button>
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

      {/* Application Detail, Status, Resume & HR Notes Modal */}
      {selectedApp && (
        <div
          className="fa-modal-backdrop"
          onClick={() => setSelectedApp(null)}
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
              onClick={() => setSelectedApp(null)}
              aria-label="Close application detail"
            >
              <CloseIcon size={18} />
            </button>

            <div className="fa-kicker">{selectedApp.reference_id}</div>
            <h2 className="fa-heading" style={{ fontSize: "1.7rem", marginBottom: 4 }}>
              {selectedApp.candidate?.full_name}
            </h2>
            <p style={{ fontSize: 13.5, color: "var(--fa-cyan)", marginBottom: 18 }}>
              Applied for {selectedApp.job?.title} ({selectedApp.job?.job_code}) ·{" "}
              {formatDateTime(selectedApp.applied_at)}
            </p>

            {/* Candidate Summary */}
            <div className="cp-detail-section">
              <h3>Candidate Profile</h3>
              <div className="fa-form-row-2" style={{ fontSize: 14 }}>
                <div>
                  <strong>Email:</strong> {selectedApp.candidate?.email}
                </div>
                <div>
                  <strong>Phone:</strong> {selectedApp.candidate?.phone}
                </div>
                <div>
                  <strong>Location:</strong> {selectedApp.candidate?.current_location}
                </div>
                <div>
                  <strong>Experience:</strong> {selectedApp.candidate?.experience_years}
                </div>
                <div>
                  <strong>Education:</strong>{" "}
                  {selectedApp.candidate?.educational_qualification}
                </div>
                <div>
                  <strong>Skills:</strong> {selectedApp.candidate?.technical_skills}
                </div>
                {selectedApp.candidate?.linkedin_url && (
                  <div>
                    <strong>LinkedIn:</strong>{" "}
                    <a
                      href={selectedApp.candidate.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--fa-cyan)" }}
                    >
                      Open Profile
                    </a>
                  </div>
                )}
                {selectedApp.candidate?.portfolio_url && (
                  <div>
                    <strong>Portfolio:</strong>{" "}
                    <a
                      href={selectedApp.candidate.portfolio_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--fa-cyan)" }}
                    >
                      Open Link
                    </a>
                  </div>
                )}
              </div>

              {selectedApp.resume && !selectedApp.resume.is_deleted && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
                  <button
                    type="button"
                    className="fa-btn-primary"
                    style={{ padding: "8px 14px", fontSize: 12 }}
                    onClick={() => handleOpenResume(selectedApp.resume, false)}
                  >
                    View Resume (Signed URL)
                  </button>
                  <button
                    type="button"
                    className="fa-btn-ghost"
                    style={{ padding: "8px 14px", fontSize: 12 }}
                    onClick={() => handleOpenResume(selectedApp.resume, true)}
                  >
                    <DownloadIcon size={14} />
                    <span>Download PDF ({formatBytes(selectedApp.resume.file_size_bytes)})</span>
                  </button>
                </div>
              )}
            </div>

            {/* Custom Answers */}
            {Array.isArray(selectedApp.custom_answers) &&
              selectedApp.custom_answers.length > 0 && (
                <div className="cp-detail-section">
                  <h3>Custom HR Question Responses</h3>
                  {selectedApp.custom_answers.map((ans, idx) => (
                    <div key={`ca-${idx}`} style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 12.5, color: "var(--fa-muted)" }}>
                        {ans.question_text}
                      </div>
                      <div style={{ fontSize: 14, color: "var(--fa-white)" }}>
                        {ans.answer || "—"}
                      </div>
                    </div>
                  ))}
                </div>
              )}

            {/* Update Status */}
            <div className="cp-detail-section">
              <h3>Update Application Status</h3>
              <div className="fa-form-row-2" style={{ alignItems: "end" }}>
                <div className="fa-input-group" style={{ marginBottom: 0 }}>
                  <label className="fa-label">New Status</label>
                  <select
                    className="fa-select"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    {APPLICATION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="fa-input-group" style={{ marginBottom: 0 }}>
                  <label className="fa-label">Status Reason / Comment</label>
                  <input
                    type="text"
                    className="fa-input"
                    placeholder="e.g. Passed technical round 1"
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={savingAction}
                className="fa-btn-primary"
                style={{ marginTop: 12, padding: "9px 16px", fontSize: 12.5 }}
                onClick={handleUpdateStatus}
              >
                Save Status Change
              </button>
            </div>

            {/* Internal HR Notes */}
            <div className="cp-detail-section">
              <h3>Internal HR Notes</h3>
              <form onSubmit={handleAddNote} style={{ marginBottom: 14 }}>
                <textarea
                  className="fa-textarea"
                  style={{ minHeight: 74, marginBottom: 8 }}
                  placeholder="Add an internal HR evaluation note (never visible to candidates)..."
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={savingAction || !noteInput.trim()}
                  className="fa-btn-ghost"
                  style={{ padding: "8px 14px", fontSize: 12 }}
                >
                  Add Internal Note
                </button>
              </form>

              {detailLoading ? (
                <p className="fa-card-text">Loading notes &amp; history...</p>
              ) : (
                <>
                  {detailData.notes.map((n) => (
                    <div
                      key={n.id}
                      style={{
                        padding: "10px 12px",
                        borderRadius: 8,
                        background: "rgba(5, 7, 13, 0.55)",
                        border: "1px solid var(--fa-border)",
                        marginBottom: 8,
                      }}
                    >
                      <div style={{ fontSize: 11.5, color: "var(--fa-cyan)" }}>
                        {n.author_email} · {formatDateTime(n.created_at)}
                      </div>
                      <div style={{ fontSize: 13.5, marginTop: 4 }}>{n.note}</div>
                    </div>
                  ))}
                </>
              )}
            </div>

            {/* Application History */}
            <div className="cp-detail-section">
              <h3>Status History</h3>
              {detailData.history.map((h) => (
                <div
                  key={h.id}
                  style={{
                    fontSize: 13,
                    padding: "6px 0",
                    borderBottom: "1px solid rgba(245,247,250,0.06)",
                  }}
                >
                  <strong>{h.old_status || "Created"}</strong> →{" "}
                  <strong style={{ color: "var(--fa-cyan)" }}>{h.new_status}</strong>
                  {h.change_reason ? ` — ${h.change_reason}` : ""}{" "}
                  <span style={{ color: "var(--fa-muted)", fontSize: 12 }}>
                    ({formatDateTime(h.changed_at)})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminApplicationsPage;
