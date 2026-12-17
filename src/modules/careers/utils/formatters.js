export const MAX_RESUME_BYTES = 2 * 1024 * 1024; // 2 MB

export const APPLICATION_STATUSES = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
  "Rejected",
  "Withdrawn",
];

export const EMPLOYMENT_TYPES = [
  "Full-Time",
  "Part-Time",
  "Contract",
  "Internship",
];

export const WORK_MODES = ["Remote", "Hybrid", "On-site"];

export const JOB_STATUSES = ["draft", "published", "unpublished", "closed"];

export function formatBytes(bytes) {
  const num = Number(bytes || 0);
  if (num <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(
    units.length - 1,
    Math.floor(Math.log(num) / Math.log(1024))
  );
  const val = num / Math.pow(1024, idx);
  return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(2)} ${units[idx]}`;
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isJobExpired(job) {
  if (!job?.application_deadline) return false;
  const todayStr = new Date().toISOString().slice(0, 10);
  return String(job.application_deadline) < todayStr;
}

export function validatePdfFile(file) {
  if (!file) {
    return "Please upload your resume in PDF format (max 2 MB).";
  }
  const fileName = (file.name || "").toLowerCase();
  const isPdfMime = file.type === "application/pdf";
  const isPdfExt = fileName.endsWith(".pdf");
  if (!isPdfMime && !isPdfExt) {
    return "Invalid file format. Only PDF (.pdf) files are accepted.";
  }
  if (file.size <= 0) {
    return "The selected PDF file appears to be empty.";
  }
  if (file.size > MAX_RESUME_BYTES) {
    return `Resume exceeds 2 MB limit (selected: ${formatBytes(file.size)}).`;
  }
  return null;
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case "published":
    case "Selected":
      return "cp-badge--success";
    case "Shortlisted":
    case "Interview Scheduled":
      return "cp-badge--cyan";
    case "Under Review":
    case "Applied":
      return "cp-badge--info";
    case "draft":
    case "unpublished":
      return "cp-badge--muted";
    case "Rejected":
    case "Withdrawn":
    case "closed":
      return "cp-badge--danger";
    default:
      return "cp-badge--muted";
  }
}

export function sanitizeFilename(name) {
  return String(name || "resume.pdf")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 80);
}
