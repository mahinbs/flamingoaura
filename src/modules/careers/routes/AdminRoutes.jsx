import React, { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AdminProtectedRoute } from "../context/AdminAuthContext";

const AdminLoginPage = lazy(() => import("../pages/admin/AdminLoginPage"));
const AdminLayout = lazy(() => import("../pages/admin/AdminLayout"));
const AdminDashboardPage = lazy(() => import("../pages/admin/AdminDashboardPage"));
const AdminJobsPage = lazy(() => import("../pages/admin/AdminJobsPage"));
const AdminJobFormPage = lazy(() => import("../pages/admin/AdminJobFormPage"));
const AdminApplicationsPage = lazy(() => import("../pages/admin/AdminApplicationsPage"));
const AdminCandidatesPage = lazy(() => import("../pages/admin/AdminCandidatesPage"));
const AdminResumesPage = lazy(() => import("../pages/admin/AdminResumesPage"));
const AdminSettingsPage = lazy(() => import("../pages/admin/AdminSettingsPage"));

function AdminRoutes() {
  return (
    <Routes>
      <Route path="/admin/login" element={<AdminLoginPage />} />

      <Route
        path="/admin"
        element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="jobs" element={<AdminJobsPage />} />
        <Route path="jobs/create" element={<AdminJobFormPage />} />
        <Route path="jobs/edit/:id" element={<AdminJobFormPage />} />
        <Route path="applications" element={<AdminApplicationsPage />} />
        <Route path="candidates" element={<AdminCandidatesPage />} />
        <Route path="resumes" element={<AdminResumesPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/admin/login" replace />} />
    </Routes>
  );
}

export default AdminRoutes;
