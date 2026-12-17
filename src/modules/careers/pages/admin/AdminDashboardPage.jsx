import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAdminDashboardData } from "../../services/adminCareerService";
import {
  formatBytes,
  formatDateTime,
  getStatusBadgeClass,
} from "../../utils/formatters";

function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchAdminDashboardData()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="fa-form-card">
        <p className="fa-card-text">Loading live recruitment metrics from PostgreSQL...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="cp-alert cp-alert--danger">
        {error || "Unable to fetch dashboard metrics."}
      </div>
    );
  }

  const s = data.stats || {};
  const usedBytes = Number(s.storage_used_bytes || 0);
  const limitBytes = Number(s.storage_limit_bytes || 500 * 1024 * 1024);
  const remainingBytes = Math.max(0, limitBytes - usedBytes);
  const usagePct = limitBytes > 0 ? Math.min(100, (usedBytes / limitBytes) * 100) : 0;
  const thresholdPct = Number(s.warning_threshold_pct || 80);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div className="fa-kicker">Executive Overview</div>
        <h1 className="fa-heading" style={{ fontSize: "1.9rem", marginBottom: 6 }}>
          Recruitment Dashboard
        </h1>
        <p className="fa-card-text" style={{ fontSize: 14 }}>
          Real-time metrics queried directly from Supabase PostgreSQL and private
          resume storage metadata.
        </p>
      </div>

      {/* Primary KPI Grid */}
      <div className="cp-kpi-grid">
        <div className="cp-kpi-card">
          <div className="cp-kpi-label">Active Jobs (Non-Expired)</div>
          <div className="cp-kpi-value">{s.total_active_jobs}</div>
          <div style={{ fontSize: 12, color: "var(--fa-muted)", marginTop: 6 }}>
            Published: {s.total_published_jobs} · Drafts: {s.total_draft_jobs} · Closed: {s.total_closed_jobs}
          </div>
        </div>

        <div className="cp-kpi-card">
          <div className="cp-kpi-label">Total Applications</div>
          <div className="cp-kpi-value">{s.total_applications}</div>
          <div style={{ fontSize: 12, color: "var(--fa-cyan)", marginTop: 6 }}>
            Under Review: {s.under_review_count} · Interviews: {s.interview_count}
          </div>
        </div>

        <div className="cp-kpi-card">
          <div className="cp-kpi-label">Total Candidates</div>
          <div className="cp-kpi-value">{s.total_candidates}</div>
          <div style={{ fontSize: 12, color: "#4ee887", marginTop: 6 }}>
            Shortlisted: {s.shortlisted_count} · Selected: {s.selected_count}
          </div>
        </div>

        <div className="cp-kpi-card">
          <div className="cp-kpi-label">Rejected / Withdrawn</div>
          <div className="cp-kpi-value">
            {Number(s.rejected_count || 0) + Number(s.withdrawn_count || 0)}
          </div>
          <div style={{ fontSize: 12, color: "#ff77ad", marginTop: 6 }}>
            Rejected: {s.rejected_count} · Withdrawn: {s.withdrawn_count}
          </div>
        </div>
      </div>

      {/* Storage Monitor Card */}
      <div className="fa-form-card" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <div className="fa-kicker" style={{ marginBottom: 4 }}>
              Resume Storage Monitor
            </div>
            <h2 className="fa-card-title" style={{ margin: 0 }}>
              {formatBytes(usedBytes)} used of {formatBytes(limitBytes)} (
              {usagePct.toFixed(1)}%)
            </h2>
          </div>

          <Link
            to="/admin/resumes"
            className="fa-btn-ghost"
            style={{ padding: "8px 14px", fontSize: 12 }}
          >
            Manage Resumes &amp; Cleanup →
          </Link>
        </div>

        <div className="cp-storage-bar-bg">
          <div
            className={`cp-storage-bar-fill ${
              usagePct >= thresholdPct ? "is-warning" : ""
            }`}
            style={{ width: `${usagePct}%` }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px 24px",
            fontSize: 13.5,
            color: "var(--fa-muted)",
          }}
        >
          <span>Remaining Storage: <strong style={{ color: "var(--fa-white)" }}>{formatBytes(remainingBytes)}</strong></span>
          <span>Stored Resumes: <strong style={{ color: "var(--fa-white)" }}>{s.stored_resumes_count}</strong></span>
          <span>Average Size: <strong style={{ color: "var(--fa-white)" }}>{formatBytes(s.avg_resume_bytes)}</strong></span>
        </div>

        {usagePct >= thresholdPct && (
          <div className="cp-alert cp-alert--warning" style={{ marginTop: 14 }}>
            <strong>Storage Alert ({usagePct.toFixed(1)}%):</strong> Resume
            storage has reached the {thresholdPct}% threshold. Review rejected or
            withdrawn candidate resumes in{" "}
            <Link to="/admin/resumes" style={{ color: "#fff" }}>
              Resumes &amp; Storage
            </Link>{" "}
            to reclaim free-tier capacity.
          </div>
        )}
      </div>

      {/* Recent Applications & Recent Activity */}
      <div className="cp-jobs-grid">
        <div className="cp-table-card">
          <div
            style={{
              padding: "16px 20px",
              borderBottom: "1px solid var(--fa-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <h3 className="fa-card-title" style={{ margin: 0, fontSize: 17 }}>
              Recent Applications
            </h3>
            <Link
              to="/admin/applications"
              style={{ fontSize: 12.5, color: "var(--fa-cyan)", textDecoration: "none" }}
            >
              View All →
            </Link>
          </div>
          <div className="cp-table-scroll">
            <table className="cp-table" style={{ minWidth: 520 }}>
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Job</th>
                  <th>Status</th>
                  <th>Applied</th>
                </tr>
              </thead>
              <tbody>
                {data.recentApplications.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", color: "var(--fa-muted)" }}>
                      No applications submitted yet.
                    </td>
                  </tr>
                ) : (
                  data.recentApplications.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{app.candidate?.full_name}</div>
                        <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                          {app.reference_id}
                        </div>
                      </td>
                      <td>{app.job?.title || "—"}</td>
                      <td>
                        <span className={`cp-badge ${getStatusBadgeClass(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                        {formatDateTime(app.applied_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="cp-table-card">
          <div
            style={{
              padding: "16px 20px",
              borderBottom: "1px solid var(--fa-border)",
            }}
          >
            <h3 className="fa-card-title" style={{ margin: 0, fontSize: 17 }}>
              Recent Recruitment Activity
            </h3>
          </div>
          <div className="cp-table-scroll">
            <table className="cp-table" style={{ minWidth: 480 }}>
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Actor</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {data.recentActivity.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ textAlign: "center", color: "var(--fa-muted)" }}>
                      No recruitment audit events recorded yet.
                    </td>
                  </tr>
                ) : (
                  data.recentActivity.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <span className="cp-badge cp-badge--info">{log.action}</span>
                        <div style={{ fontSize: 11.5, color: "var(--fa-muted)", marginTop: 4 }}>
                          {log.entity_type}
                        </div>
                      </td>
                      <td style={{ fontSize: 12.5 }}>{log.actor_email || "System"}</td>
                      <td style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                        {formatDateTime(log.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboardPage;
