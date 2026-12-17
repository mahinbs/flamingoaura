import { companyDetails } from "../globals/constants";
import {
  saveInquiryRecord,
  syncRecordToExcelWebhook,
} from "../utils/excelExport";

const FALLBACK_RELAY =
  process.env.REACT_APP_EMAIL_ENDPOINT ||
  "https://send-mail-redirect-boostmysites.vercel.app/send-email";

async function sendRequest(url, payload, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/plain, */*",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const rawText = await response.text();

    // If local dev server returns HTML fallback for /api/send-email, signal fallback
    if (url.startsWith("/") && contentType.includes("text/html")) {
      return { notMounted: true };
    }

    let parsed = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { message: rawText };
      }
    }

    if (!response.ok) {
      if (url.startsWith("/") && response.status === 404) {
        return { notMounted: true };
      }
      throw new Error(
        parsed?.error ||
          parsed?.message ||
          `Request failed with status ${response.status}`
      );
    }

    if (parsed?.error) {
      throw new Error(parsed.error);
    }

    return parsed || { success: true };
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("Mail request timed out. Please try again or use direct mail.");
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function postEmailPayload(payload, recordInput) {
  const savedRecord = saveInquiryRecord({
    ...recordInput,
    status: "Sending",
  });

  // Optional parallel client-side Excel / Google Sheets webhook sync
  syncRecordToExcelWebhook(savedRecord).catch(() => {
    // Non-blocking: Excel sync failure should not block mail submission
  });

  // Prefer edge/serverless /api/send-email (Cloudflare Pages Function or Vercel API)
  try {
    const edgeResult = await sendRequest("/api/send-email", {
      ...payload,
      record: savedRecord,
    });
    if (!edgeResult?.notMounted) {
      saveInquiryRecord({ ...savedRecord, status: "Delivered" });
      return { ...edgeResult, record: savedRecord };
    }
  } catch (err) {
    // If /api/send-email fails due to network or isn't mounted, try direct relay
    if (!FALLBACK_RELAY) throw err;
  }

  const relayResult = await sendRequest(FALLBACK_RELAY, payload);
  saveInquiryRecord({ ...savedRecord, status: "Delivered" });
  return { ...relayResult, record: savedRecord };
}

export function buildMailtoHref({ subject, body }) {
  return `mailto:${companyDetails.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export async function submitContactInquiry(values) {
  const emailBody = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Phone: ${values.phone}`,
    `Message:\n${values.message}`,
  ].join("\n\n");

  const payload = {
    name: companyDetails.name,
    to: companyDetails.email,
    subject: `New Inquiry from ${values.name} - Flamingo`,
    body: emailBody,
  };

  return postEmailPayload(payload, {
    type: "Contact Inquiry",
    serviceCategory: "General Contact",
    serviceName: "General Consultation",
    name: values.name,
    email: values.email,
    phone: values.phone,
    message: values.message,
  });
}

export async function submitServiceQuery(values) {
  const serviceLabel = values.serviceName || "General Service Consultation";
  const categoryLabel = values.serviceCategory || "Flamingo Solutions";

  const emailBody = [
    `Service Category: ${categoryLabel}`,
    `Requested Service: ${serviceLabel}`,
    `Client Name: ${values.name}`,
    `Client Email: ${values.email}`,
    `Phone / WhatsApp: ${values.phone}`,
    values.company ? `Company / Organization: ${values.company}` : null,
    `Project / Query Details:\n${values.message}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const payload = {
    name: `${values.name} (${companyDetails.name} Web Query)`,
    to: companyDetails.email,
    subject: `Service Query: ${serviceLabel} - ${companyDetails.name}`,
    body: emailBody,
  };

  return postEmailPayload(payload, {
    type: "Service Query",
    serviceCategory: categoryLabel,
    serviceName: serviceLabel,
    name: values.name,
    email: values.email,
    phone: values.phone,
    company: values.company,
    message: values.message,
  });
}
