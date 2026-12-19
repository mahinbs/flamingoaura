import React, { useState } from "react";
import toast from "react-hot-toast";
import Banner from "../../sections/common/banner";
import banner from "../../../assets/images/contuctbanner.webp";
import {
  clearStoredInquiries,
  exportInquiriesToCsv,
  exportInquiriesToExcel,
  exportServicesCatalogToExcel,
  getExcelWebhookUrl,
  getStoredInquiries,
  setExcelWebhookUrl,
  syncRecordToExcelWebhook,
} from "../../../utils/excelExport";
import { CheckCircleIcon, SparklesIcon } from "../../elements/BrandIcons";

function InquiriesExcelPage() {
  const [inquiries, setInquiries] = useState(() => getStoredInquiries());
  const [webhookUrl, setWebhookUrlState] = useState(() => getExcelWebhookUrl());
  const [testingWebhook, setTestingWebhook] = useState(false);

  const handleSaveWebhook = (e) => {
    e.preventDefault();
    setExcelWebhookUrl(webhookUrl);
    toast.success(
      webhookUrl.trim()
        ? "Excel / Sheet webhook saved"
        : "Excel webhook cleared"
    );
  };

  const handleTestWebhook = async () => {
    if (!webhookUrl.trim()) {
      toast.error("Please enter a Microsoft Power Automate or Google Apps Script webhook URL first.");
      return;
    }
    setTestingWebhook(true);
    try {
      await syncRecordToExcelWebhook(
        {
          id: `TEST-${Date.now().toString(36).toUpperCase()}`,
          submittedAt: new Date().toISOString(),
          type: "Connection Test",
          serviceCategory: "System",
          serviceName: "Excel Sync Verification",
          name: "Flamingoaura Admin",
          email: "info@flamingoaura.com",
          phone: "+91-7330690244",
          company: "Flamingoaura Private Limited",
          message: "Test row pushed from Flamingo Aura Excel Sync Console.",
          status: "Test",
        },
        webhookUrl.trim()
      );
      toast.success("Test row sent to your Excel / Sheet webhook!");
    } catch (err) {
      toast.error(err.message || "Webhook test failed");
    } finally {
      setTestingWebhook(false);
    }
  };

  const handleClear = () => {
    clearStoredInquiries();
    setInquiries([]);
    toast.success("Local inquiry log cleared");
  };

  return (
    <>
      <Banner _data={{ img: banner, title: "Excel & Leads Export" }} />

      <section className="fa-section fa-section--navy">
        <div className="fa-container">
          <div className="fa-section-head fa-section-head--center">
            <div className="fa-kicker">
              <SparklesIcon size={14} />
              <span>Microsoft Excel &amp; Spreadsheet Hub</span>
            </div>
            <h2 className="fa-heading">
              Export Leads &amp;{" "}
              <span className="fa-hl" style={{ fontSize: "1.08em" }}>
                Services
              </span>{" "}
              to Excel
            </h2>
            <p className="fa-lead">
              Download structured Microsoft Excel workbooks (<code>.xls</code>) or
              UTF-8 <code>.csv</code> files, or connect a Power Automate / Google
              Sheets webhook for real-time spreadsheet sync on Cloudflare or Vercel.
            </p>
          </div>

          {/* Export Action Bar */}
          <div
            className="fa-form-card fa-spotlight-card"
            style={{
              marginBottom: 28,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div>
              <h3 className="fa-card-title" style={{ marginBottom: 4 }}>
                Captured Inquiries ({inquiries.length})
              </h3>
              <p className="fa-card-text" style={{ fontSize: 14 }}>
                Includes all service queries &amp; contact submissions recorded on this device plus the full Services Catalog sheet.
              </p>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button
                type="button"
                className="fa-btn-primary"
                onClick={() => {
                  exportInquiriesToExcel(inquiries);
                  toast.success("Downloaded Excel workbook (.xls)");
                }}
              >
                <span>Export Inquiries (.xls)</span>
              </button>
              <button
                type="button"
                className="fa-btn-ghost"
                onClick={() => {
                  exportInquiriesToCsv(inquiries);
                  toast.success("Downloaded Excel CSV (.csv)");
                }}
              >
                <span>Export CSV (.csv)</span>
              </button>
              <button
                type="button"
                className="fa-btn-ghost"
                onClick={() => {
                  exportServicesCatalogToExcel();
                  toast.success("Downloaded Services Catalog (.xls)");
                }}
              >
                <span>Services Catalog (.xls)</span>
              </button>
              {inquiries.length > 0 && (
                <button
                  type="button"
                  className="fa-btn-ghost"
                  style={{ borderColor: "rgba(233, 30, 114, 0.45)" }}
                  onClick={handleClear}
                >
                  <span>Clear Log</span>
                </button>
              )}
            </div>
          </div>

          {/* Live Excel / Power Automate / Google Sheets Webhook Config */}
          <form
            onSubmit={handleSaveWebhook}
            className="fa-form-card fa-spotlight-card"
            style={{ marginBottom: 28 }}
          >
            <h3 className="fa-card-title" style={{ marginBottom: 8 }}>
              Live Excel / Google Sheets Webhook (Optional)
            </h3>
            <p className="fa-card-text" style={{ marginBottom: 16, fontSize: 14 }}>
              Paste a Microsoft Power Automate HTTP Trigger URL (for Excel Online) or
              Google Apps Script Web App URL to automatically append every inquiry row.
              For production-wide sync across all visitors, also set{" "}
              <code>EXCEL_WEBHOOK_URL</code> in Cloudflare Pages or Vercel environment
              variables.
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                alignItems: "center",
              }}
            >
              <input
                type="url"
                className="fa-input"
                style={{ flex: "1 1 320px" }}
                placeholder="https://prod-xx.westus.logic.azure.com:443/workflows/..."
                value={webhookUrl}
                onChange={(e) => setWebhookUrlState(e.target.value)}
              />
              <button type="submit" className="fa-btn-primary">
                <CheckCircleIcon size={16} />
                <span>Save Webhook</span>
              </button>
              <button
                type="button"
                className="fa-btn-ghost"
                disabled={testingWebhook}
                onClick={handleTestWebhook}
              >
                <span>{testingWebhook ? "Testing..." : "Test Sync"}</span>
              </button>
            </div>
          </form>

          {/* Inquiries Table */}
          <div className="fa-form-card" style={{ overflowX: "auto" }}>
            {inquiries.length === 0 ? (
              <p className="fa-card-text" style={{ textAlign: "center", padding: "24px 0" }}>
                No inquiries captured in this browser yet. Submit a Service Query or Contact
                form to see rows appear here ready for Excel export.
              </p>
            ) : (
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 13.5,
                  minWidth: 760,
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid var(--fa-border-strong)",
                      textAlign: "left",
                      color: "var(--fa-cyan)",
                    }}
                  >
                    <th style={{ padding: "10px 12px" }}>Date</th>
                    <th style={{ padding: "10px 12px" }}>Service</th>
                    <th style={{ padding: "10px 12px" }}>Client</th>
                    <th style={{ padding: "10px 12px" }}>Email / Phone</th>
                    <th style={{ padding: "10px 12px" }}>Requirements</th>
                    <th style={{ padding: "10px 12px" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((item) => (
                    <tr
                      key={item.id}
                      style={{ borderBottom: "1px solid var(--fa-border)" }}
                    >
                      <td style={{ padding: "12px", color: "var(--fa-muted)", whiteSpace: "nowrap" }}>
                        {new Date(item.submittedAt).toLocaleString()}
                      </td>
                      <td style={{ padding: "12px" }}>
                        <strong style={{ color: "var(--fa-white)", display: "block" }}>
                          {item.serviceName}
                        </strong>
                        <span style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                          {item.serviceCategory}
                        </span>
                      </td>
                      <td style={{ padding: "12px", color: "var(--fa-white)" }}>
                        {item.name}
                        {item.company ? (
                          <div style={{ fontSize: 12, color: "var(--fa-muted)" }}>
                            {item.company}
                          </div>
                        ) : null}
                      </td>
                      <td style={{ padding: "12px" }}>
                        <div style={{ color: "var(--fa-cyan)" }}>{item.email}</div>
                        <div style={{ color: "var(--fa-muted)", fontSize: 12.5 }}>
                          {item.phone}
                        </div>
                      </td>
                      <td style={{ padding: "12px", color: "var(--fa-muted)", maxWidth: 280 }}>
                        {item.message}
                      </td>
                      <td style={{ padding: "12px" }}>
                        <span className="fa-chip" style={{ color: "var(--fa-cyan)" }}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default InquiriesExcelPage;
