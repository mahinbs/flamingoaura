import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { DownloadIcon } from "../../components/CareerIcons";
import {
  exportCandidatesCsv,
  exportFullDatabaseBackupJson,
  exportResumeStorageManifest,
  fetchBackupRecords,
  fetchPortalSettings,
  updatePortalSettings,
} from "../../services/adminCareerService";
import { formatDateTime } from "../../utils/formatters";

function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState("");

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, b] = await Promise.all([
        fetchPortalSettings(),
        fetchBackupRecords(),
      ]);
      setSettings(s);
      setBackups(b);
    } catch (err) {
      toast.error(err.message || "Failed to load settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await updatePortalSettings(settings);
      setSettings(updated);
      toast.success("Retention and storage settings saved.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async (type) => {
    setExporting(type);
    try {
      if (type === "json") {
        const counts = await exportFullDatabaseBackupJson();
        toast.success(
          `Exported database snapshot (${counts.jobs} jobs, ${counts.candidates} candidates, ${counts.applications} applications).`
        );
      } else if (type === "candidates") {
        const count = await exportCandidatesCsv();
        toast.success(`Exported ${count} candidate rows to CSV.`);
      } else if (type === "manifest") {
        const count = await exportResumeStorageManifest();
        toast.success(`Exported ${count} resume storage records to CSV.`);
      }
      const nextBackups = await fetchBackupRecords();
      setBackups(nextBackups);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExporting("");
    }
  };

  if (loading) {
    return (
      <div className="fa-form-card">
        <p className="fa-card-text">Loading retention settings and backup records...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <div className="fa-kicker">Governance &amp; Continuity</div>
        <h1 className="fa-heading" style={{ fontSize: "1.9rem", margin: 0 }}>
          Settings, Retention &amp; Backup
        </h1>
      </div>

      {/* Retention & Storage Policy Form */}
      {settings && (
        <form
          onSubmit={handleSaveSettings}
          className="fa-form-card"
          style={{ marginBottom: 24 }}
        >
          <h2 className="fa-card-title" style={{ marginBottom: 16 }}>
            Storage Thresholds &amp; Data Retention Policy
          </h2>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="st-limit">
                Storage Capacity Limit (MB)
              </label>
              <input
                id="st-limit"
                type="number"
                min={50}
                max={102400}
                className="fa-input"
                value={settings.storage_limit_mb}
                onChange={(e) =>
                  setSettings({ ...settings, storage_limit_mb: e.target.value })
                }
              />
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="st-warn">
                Warning Threshold (%)
              </label>
              <input
                id="st-warn"
                type="number"
                min={50}
                max={95}
                className="fa-input"
                value={settings.warning_threshold_pct}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    warning_threshold_pct: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="fa-form-row-2">
            <div className="fa-input-group">
              <label className="fa-label" htmlFor="st-rej-days">
                Rejected Resume Retention Window (Days)
              </label>
              <input
                id="st-rej-days"
                type="number"
                min={7}
                className="fa-input"
                value={settings.rejected_retention_days}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    rejected_retention_days: e.target.value,
                  })
                }
              />
            </div>

            <div className="fa-input-group">
              <label className="fa-label" htmlFor="st-wd-days">
                Withdrawn Resume Retention Window (Days)
              </label>
              <input
                id="st-wd-days"
                type="number"
                min={7}
                className="fa-input"
                value={settings.withdrawn_retention_days}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    withdrawn_retention_days: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="fa-input-group">
            <label className="fa-label" htmlFor="st-policy">
              Candidate Consent Privacy Policy Text
            </label>
            <textarea
              id="st-policy"
              className="fa-textarea"
              style={{ minHeight: 90 }}
              value={settings.privacy_policy_text}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  privacy_policy_text: e.target.value,
                })
              }
            />
          </div>

          <button type="submit" disabled={saving} className="fa-btn-primary">
            {saving ? "Saving Settings..." : "Save Policy Settings"}
          </button>
        </form>
      )}

      {/* Free-Tier Manual Backup & Export Center */}
      <div className="fa-form-card" style={{ marginBottom: 24 }}>
        <h2 className="fa-card-title" style={{ marginBottom: 10 }}>
          Free-Tier Database &amp; Resume Backup Exports
        </h2>
        <p className="fa-card-text" style={{ fontSize: 14, marginBottom: 18 }}>
          On the Supabase Free Plan, point-in-time automated backups are not
          included. Use these administrator-triggered exports weekly (or before
          bulk cleanup) to store encrypted offline copies of all tables and
          storage paths.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
          <button
            type="button"
            disabled={Boolean(exporting)}
            className="fa-btn-primary"
            onClick={() => handleExport("json")}
          >
            <DownloadIcon size={15} />
            <span>
              {exporting === "json"
                ? "Exporting JSON..."
                : "Export Full Database (.json)"}
            </span>
          </button>

          <button
            type="button"
            disabled={Boolean(exporting)}
            className="fa-btn-ghost"
            onClick={() => handleExport("candidates")}
          >
            <DownloadIcon size={15} />
            <span>
              {exporting === "candidates"
                ? "Exporting CSV..."
                : "Export Candidates (.csv)"}
            </span>
          </button>

          <button
            type="button"
            disabled={Boolean(exporting)}
            className="fa-btn-ghost"
            onClick={() => handleExport("manifest")}
          >
            <DownloadIcon size={15} />
            <span>
              {exporting === "manifest"
                ? "Exporting Manifest..."
                : "Export Resume Storage Manifest (.csv)"}
            </span>
          </button>
        </div>

        <div className="cp-alert">
          <strong>Recommended Free-Tier Backup Procedure:</strong>
          <ol style={{ margin: "8px 0 0", paddingLeft: 18 }}>
            <li>Export Full Database JSON and Candidates CSV weekly to secure company storage.</li>
            <li>For binary PDFs, download individual/shortlisted resumes via signed URLs or sync the private <code>resumes</code> bucket via Supabase CLI (<code>supabase storage cp -r ss:///resumes ./backup-resumes</code>).</li>
            <li>Before deleting Rejected/Withdrawn resumes after {settings?.rejected_retention_days || 90} days, export a manifest backup and verify no Selected candidates are included.</li>
          </ol>
        </div>
      </div>

      {/* Backup Status Records */}
      <div className="cp-table-card">
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--fa-border)",
          }}
        >
          <h3 className="fa-card-title" style={{ margin: 0, fontSize: 17 }}>
            Backup &amp; Export History
          </h3>
        </div>
        <div className="cp-table-scroll">
          <table className="cp-table" style={{ minWidth: 560 }}>
            <thead>
              <tr>
                <th>Export Type</th>
                <th>Records</th>
                <th>Exported By</th>
                <th>Notes</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {backups.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", color: "var(--fa-muted)" }}>
                    No manual backup exports recorded yet.
                  </td>
                </tr>
              ) : (
                backups.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <span className="cp-badge cp-badge--cyan">{b.backup_type}</span>
                    </td>
                    <td>{b.record_count}</td>
                    <td>{b.exported_by_email || "Admin"}</td>
                    <td style={{ fontSize: 12.5, color: "var(--fa-muted)" }}>{b.notes}</td>
                    <td style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                      {formatDateTime(b.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminSettingsPage;
