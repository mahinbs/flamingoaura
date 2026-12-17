import { ourServices, serviceCategories } from "../globals/constants";

const INQUIRIES_STORAGE_KEY = "fa_inquiries_v1";
const WEBHOOK_STORAGE_KEY = "fa_excel_webhook_url";

function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function getExcelWebhookUrl() {
  if (typeof window !== "undefined") {
    const saved = window.localStorage.getItem(WEBHOOK_STORAGE_KEY);
    if (saved) return saved;
  }
  return process.env.REACT_APP_EXCEL_WEBHOOK_URL || "";
}

export function setExcelWebhookUrl(url) {
  if (typeof window === "undefined") return;
  const trimmed = (url || "").trim();
  if (trimmed) {
    window.localStorage.setItem(WEBHOOK_STORAGE_KEY, trimmed);
  } else {
    window.localStorage.removeItem(WEBHOOK_STORAGE_KEY);
  }
}

export function getStoredInquiries() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(INQUIRIES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInquiryRecord(record) {
  if (typeof window === "undefined") return record;
  const entry = {
    id: record.id || `FA-${Date.now().toString(36).toUpperCase()}`,
    submittedAt: record.submittedAt || new Date().toISOString(),
    type: record.type || "Service Query",
    serviceCategory: record.serviceCategory || "General",
    serviceName: record.serviceName || "General Consultation",
    name: record.name || "",
    email: record.email || "",
    phone: record.phone || "",
    company: record.company || "",
    message: record.message || "",
    status: record.status || "Mailed",
    sourceUrl: window.location.href,
  };

  try {
    const existing = getStoredInquiries();
    const updated = [entry, ...existing].slice(0, 250);
    window.localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }

  return entry;
}

export function clearStoredInquiries() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(INQUIRIES_STORAGE_KEY);
}

export async function syncRecordToExcelWebhook(record, overrideUrl = "") {
  const url = (overrideUrl || getExcelWebhookUrl()).trim();
  if (!url) return { skipped: true };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record),
  });

  if (!response.ok) {
    throw new Error(`Excel webhook failed (${response.status})`);
  }

  return { synced: true };
}

export function buildServicesCatalogRows() {
  const rows = [];
  ourServices.forEach((s) => {
    rows.push([
      "Core Digital & AI",
      s.heading,
      s.shortDescription || s.description,
    ]);
  });

  serviceCategories.forEach((cat) => {
    cat.services.forEach((sub) => {
      rows.push([cat.heading, sub.name, sub.description]);
    });
  });

  return rows;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates and downloads a real multi-sheet Microsoft Excel (.xls SpreadsheetML) workbook.
 */
export function downloadExcelWorkbook({ filename = "flamingoaura-export.xls", sheets }) {
  const worksheetXml = sheets
    .map((sheet) => {
      const colDefs = (sheet.colWidths || sheet.headers.map(() => 160))
        .map((w) => `<Column ss:AutoFitWidth="0" ss:Width="${w}"/>`)
        .join("");

      const headerCells = sheet.headers
        .map(
          (h) =>
            `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(
              h
            )}</Data></Cell>`
        )
        .join("");

      const dataRows = (sheet.rows || [])
        .map((row) => {
          const cells = row
            .map((cell) => {
              const isNum = typeof cell === "number" && Number.isFinite(cell);
              return `<Cell ss:StyleID="Body"><Data ss:Type="${
                isNum ? "Number" : "String"
              }">${escapeXml(cell)}</Data></Cell>`;
            })
            .join("");
          return `<Row>${cells}</Row>`;
        })
        .join("");

      const safeSheetName = escapeXml(sheet.name.slice(0, 31));
      return `
        <Worksheet ss:Name="${safeSheetName}">
          <Table>
            ${colDefs}
            <Row ss:Height="24">${headerCells}</Row>
            ${dataRows}
          </Table>
        </Worksheet>`;
    })
    .join("");

  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Header">
      <Font ss:Bold="1" ss:Color="#FFFFFF" ss:Size="11"/>
      <Interior ss:Color="#090E1A" ss:Pattern="Solid"/>
      <Alignment ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="Body">
      <Font ss:Size="10"/>
      <Alignment ss:Vertical="Top" ss:WrapText="1"/>
    </Style>
  </Styles>
  ${worksheetXml}
</Workbook>`;

  const blob = new Blob([workbookXml], {
    type: "application/vnd.ms-excel;charset=utf-8;",
  });
  triggerDownload(blob, filename);
}

/**
 * Generates and downloads a UTF-8 BOM CSV file compatible with Microsoft Excel.
 */
export function downloadCsv({ filename = "flamingoaura-export.csv", headers, rows }) {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...(rows || []).map((row) => row.map(escapeCsvCell).join(",")),
  ];
  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, filename);
}

export function exportInquiriesToExcel(records = getStoredInquiries()) {
  const rows = records.map((r) => [
    r.id,
    r.submittedAt,
    r.type,
    r.serviceCategory,
    r.serviceName,
    r.name,
    r.email,
    r.phone,
    r.company || "-",
    r.message,
    r.status,
  ]);

  downloadExcelWorkbook({
    filename: `flamingoaura-inquiries-${new Date().toISOString().slice(0, 10)}.xls`,
    sheets: [
      {
        name: "Client Inquiries",
        headers: [
          "Inquiry ID",
          "Submitted At",
          "Type",
          "Service Category",
          "Service Name",
          "Client Name",
          "Email",
          "Phone",
          "Company",
          "Requirements",
          "Status",
        ],
        colWidths: [95, 145, 95, 155, 190, 130, 175, 120, 130, 280, 90],
        rows,
      },
      {
        name: "Services Catalog",
        headers: ["Category", "Service Name", "Description"],
        colWidths: [170, 210, 360],
        rows: buildServicesCatalogRows(),
      },
    ],
  });
}

export function exportInquiriesToCsv(records = getStoredInquiries()) {
  const rows = records.map((r) => [
    r.id,
    r.submittedAt,
    r.type,
    r.serviceCategory,
    r.serviceName,
    r.name,
    r.email,
    r.phone,
    r.company || "-",
    r.message,
    r.status,
  ]);

  downloadCsv({
    filename: `flamingoaura-inquiries-${new Date().toISOString().slice(0, 10)}.csv`,
    headers: [
      "Inquiry ID",
      "Submitted At",
      "Type",
      "Service Category",
      "Service Name",
      "Client Name",
      "Email",
      "Phone",
      "Company",
      "Requirements",
      "Status",
    ],
    rows,
  });
}

export function exportServicesCatalogToExcel() {
  downloadExcelWorkbook({
    filename: `flamingoaura-services-catalog.xls`,
    sheets: [
      {
        name: "Flamingo Services",
        headers: ["Category", "Service Name", "Description"],
        colWidths: [180, 220, 380],
        rows: buildServicesCatalogRows(),
      },
    ],
  });
}
