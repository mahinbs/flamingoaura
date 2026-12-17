import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CloseIcon } from "../../../../app/elements/BrandIcons";
import { DownloadIcon, TrashIcon } from "../../components/CareerIcons";
import {
  deleteCandidatePermanently,
  exportCandidatesCsv,
  fetchAdminCandidates,
} from "../../services/adminCareerService";
import {
  formatDateTime,
  getStatusBadgeClass,
} from "../../utils/formatters";

function AdminCandidatesPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [candidates, setCandidates] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 320);
    return () => clearTimeout(t);
  }, [search]);

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminCandidates({
        search: debouncedSearch,
        page,
        pageSize,
      });
      setCandidates(res.candidates);
      setTotalCount(res.totalCount);
    } catch (err) {
      toast.error(err.message || "Failed to load candidates.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, pageSize]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const handlePermanentDelete = async (cand) => {
    if (
      !window.confirm(
        `PERMANENTLY DELETE candidate "${cand.full_name}" (${cand.email})? This will remove their profile, all application records, and stored resumes. This action cannot be undone.`
      )
    ) {
      return;
    }
    setBusyId(cand.id);
    try {
      await deleteCandidatePermanently(cand.id);
      toast.success("Candidate permanently deleted.");
      if (selectedCandidate?.id === cand.id) setSelectedCandidate(null);
      loadCandidates();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = async () => {
    try {
      const count = await exportCandidatesCsv();
      toast.success(`Exported ${count} candidate records to CSV.`);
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
          <div className="fa-kicker">Talent Database</div>
          <h1 className="fa-heading" style={{ fontSize: "1.9rem", margin: 0 }}>
            Candidates ({totalCount})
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
          >
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
          </select>

          <button
            type="button"
            className="fa-btn-ghost"
            style={{ padding: "9px 15px", fontSize: 12.5 }}
            onClick={handleExportCsv}
          >
            <DownloadIcon size={15} />
            <span>Export All Candidates (.csv)</span>
          </button>
        </div>
      </div>

      <div className="fa-form-card" style={{ padding: 16, marginBottom: 20 }}>
        <input
          type="search"
          className="fa-input"
          placeholder="Search candidates by name, email, phone, location, or technical skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="cp-table-card">
        <div className="cp-table-scroll">
          <table className="cp-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Location &amp; Education</th>
                <th>Experience &amp; Skills</th>
                <th>Applications</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 32 }}>
                    Loading candidates...
                  </td>
                </tr>
              ) : candidates.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: 32, color: "var(--fa-muted)" }}>
                    No candidate profiles found.
                  </td>
                </tr>
              ) : (
                candidates.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{c.full_name}</div>
                      <div style={{ fontSize: 12, color: "var(--fa-cyan)" }}>{c.email}</div>
                      <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>{c.phone}</div>
                    </td>
                    <td>
                      <div>{c.current_location}</div>
                      <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                        {c.educational_qualification}
                      </div>
                    </td>
                    <td>
                      <div>{c.experience_years}</div>
                      <div style={{ fontSize: 12, color: "var(--fa-muted)", maxWidth: 240 }}>
                        {c.technical_skills}
                      </div>
                    </td>
                    <td>
                      <span className="cp-badge cp-badge--info">
                        {(c.applications || []).length} Role(s)
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                      {formatDateTime(c.created_at)}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="fa-subservice-query"
                          onClick={() => setSelectedCandidate(c)}
                        >
                          Profile
                        </button>
                        <button
                          type="button"
                          disabled={busyId === c.id}
                          className="fa-subservice-query fa-subservice-query--danger"
                          onClick={() => handlePermanentDelete(c)}
                        >
                          <TrashIcon size={12} />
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

      {selectedCandidate && (
        <div
          className="fa-modal-backdrop"
          onClick={() => setSelectedCandidate(null)}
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
              onClick={() => setSelectedCandidate(null)}
              aria-label="Close candidate profile"
            >
              <CloseIcon size={18} />
            </button>

            <div className="fa-kicker">Candidate Profile</div>
            <h2 className="fa-heading" style={{ fontSize: "1.75rem" }}>
              {selectedCandidate.full_name}
            </h2>

            <div className="cp-detail-section">
              <div className="fa-form-row-2" style={{ fontSize: 14 }}>
                <div><strong>Email:</strong> {selectedCandidate.email}</div>
                <div><strong>Phone:</strong> {selectedCandidate.phone}</div>
                <div><strong>Location:</strong> {selectedCandidate.current_location}</div>
                <div><strong>Experience:</strong> {selectedCandidate.experience_years}</div>
                <div><strong>Education:</strong> {selectedCandidate.educational_qualification}</div>
                <div><strong>Skills:</strong> {selectedCandidate.technical_skills}</div>
              </div>
            </div>

            <div className="cp-detail-section">
              <h3>Applications Submitted ({(selectedCandidate.applications || []).length})</h3>
              {(selectedCandidate.applications || []).map((app) => (
                <div
                  key={app.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "10px 0",
                    borderBottom: "1px solid var(--fa-border)",
                  }}
                >
                  <div>
                    <strong>{app.job?.title || "Role"}</strong> ({app.job?.job_code})
                    <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                      Ref: {app.reference_id} · {formatDateTime(app.applied_at)}
                    </div>
                  </div>
                  <span className={`cp-badge ${getStatusBadgeClass(app.status)}`}>
                    {app.status}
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

export default AdminCandidatesPage;
