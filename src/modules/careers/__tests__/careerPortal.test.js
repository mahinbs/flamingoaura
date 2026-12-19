import React from "react";
import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import {
  formatBytes,
  isJobExpired,
  MAX_RESUME_BYTES,
  validatePdfFile,
} from "../utils/formatters";
import {
  AdminAuthProvider,
  AdminProtectedRoute,
} from "../context/AdminAuthContext";
import CareersListingPage from "../pages/public/CareersListingPage";

describe("Career Portal Utilities & Validation", () => {
  test("validatePdfFile accepts valid PDF under 2 MB", () => {
    const validFile = new File(["%PDF-1.4 mock content"], "resume.pdf", {
      type: "application/pdf",
    });
    expect(validatePdfFile(validFile)).toBeNull();
  });

  test("validatePdfFile rejects non-PDF files", () => {
    const docFile = new File(["word content"], "resume.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    expect(validatePdfFile(docFile)).toMatch(/Only PDF/i);
  });

  test("validatePdfFile rejects files larger than 2 MB", () => {
    const oversized = {
      name: "large.pdf",
      type: "application/pdf",
      size: MAX_RESUME_BYTES + 1024,
    };
    expect(validatePdfFile(oversized)).toMatch(/exceeds 2 MB/i);
  });

  test("validatePdfFile rejects empty PDF files", () => {
    const emptyFile = {
      name: "empty.pdf",
      type: "application/pdf",
      size: 0,
    };
    expect(validatePdfFile(emptyFile)).toMatch(/empty/i);
  });

  test("isJobExpired detects past deadlines and allows open/future deadlines", () => {
    expect(isJobExpired({ application_deadline: "2020-01-01" })).toBe(true);
    expect(isJobExpired({ application_deadline: "2099-12-31" })).toBe(false);
    expect(isJobExpired({ application_deadline: null })).toBe(false);
  });

  test("formatBytes formats storage values accurately", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(256 * 1024)).toBe("256 KB");
    expect(formatBytes(500 * 1024 * 1024)).toBe("500 MB");
  });
});

describe("Career Portal Access Control & Public Page Resilience", () => {
  test("AdminProtectedRoute redirects unauthorized users to /admin/login", async () => {
    render(
      <AdminAuthProvider>
        <MemoryRouter initialEntries={["/admin/dashboard"]}>
          <Routes>
            <Route path="/admin/login" element={<div>Admin Login Screen</div>} />
            <Route
              path="/admin/dashboard"
              element={
                <AdminProtectedRoute>
                  <div>Secret Admin Dashboard</div>
                </AdminProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AdminAuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText("Admin Login Screen")).toBeInTheDocument();
    });
    expect(screen.queryByText("Secret Admin Dashboard")).not.toBeInTheDocument();
  });

  test("CareersListingPage renders safely when Supabase env is not yet configured", async () => {
    render(
      <MemoryRouter initialEntries={["/careers"]}>
        <CareersListingPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/No Active Openings Found/i)).toBeInTheDocument();
    });
    expect(
      screen.getByText(/Career Portal Backend Pending Configuration/i)
    ).toBeInTheDocument();
  });
});
