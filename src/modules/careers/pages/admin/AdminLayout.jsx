import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAdminAuth } from "../../context/AdminAuthContext";
import {
  BriefcaseIcon,
  DashboardIcon,
  FileTextIcon,
  HardDriveIcon,
  LogOutIcon,
  PlusIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
} from "../../components/CareerIcons";
import "../../styles/careers-portal.css";

const NAV_LINKS = [
  { to: "/admin/dashboard", label: "Dashboard", Icon: DashboardIcon },
  { to: "/admin/jobs", label: "Job Openings", Icon: BriefcaseIcon },
  { to: "/admin/jobs/create", label: "Create New Job", Icon: PlusIcon },
  { to: "/admin/applications", label: "Applications", Icon: FileTextIcon },
  { to: "/admin/candidates", label: "Candidates", Icon: UsersIcon },
  { to: "/admin/resumes", label: "Resumes & Storage", Icon: HardDriveIcon },
  { to: "/admin/settings", label: "Settings & Backup", Icon: SettingsIcon },
];

function AdminLayout() {
  const { adminProfile, signOut } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    toast.success("Signed out of Admin Portal.");
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="cp-admin-shell">
      <aside className={`cp-admin-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div>
          <Link
            to="/admin/dashboard"
            className="cp-admin-brand"
            onClick={() => setSidebarOpen(false)}
          >
            <img src="/logo-mark.png" alt="Flamingoaura" />
            <div>
              <div
                style={{
                  fontFamily: "var(--fa-font-display)",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "var(--fa-white)",
                }}
              >
                Flamingo HR
              </div>
              <div style={{ fontSize: 11, color: "var(--fa-cyan)" }}>
                Career Admin Portal
              </div>
            </div>
          </Link>

          <ul className="cp-admin-nav">
            {NAV_LINKS.map((item) => {
              const IconComp = item.Icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/admin/jobs"}
                    className={({ isActive }) =>
                      `cp-admin-nav-link ${isActive ? "active" : ""}`
                    }
                    onClick={() => setSidebarOpen(false)}
                  >
                    <IconComp size={17} />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>

        <div style={{ borderTop: "1px solid var(--fa-border)", paddingTop: 16 }}>
          <div style={{ padding: "0 8px 12px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--fa-white)" }}>
              {adminProfile?.full_name || "Administrator"}
            </div>
            <div style={{ fontSize: 11.5, color: "var(--fa-muted)", wordBreak: "break-all" }}>
              {adminProfile?.email}
            </div>
            <span
              className="cp-badge cp-badge--cyan"
              style={{ marginTop: 8, fontSize: 10 }}
            >
              <ShieldIcon size={11} />
              {adminProfile?.role || "admin"}
            </span>
          </div>

          <Link
            to="/careers"
            className="cp-admin-nav-link"
            style={{ marginBottom: 6 }}
            onClick={() => setSidebarOpen(false)}
          >
            <span>View Public Careers →</span>
          </Link>

          <button
            type="button"
            className="cp-admin-nav-link"
            style={{
              width: "100%",
              background: "rgba(233, 30, 114, 0.1)",
              border: "1px solid rgba(233, 30, 114, 0.28)",
              color: "#ff8ab8",
              cursor: "pointer",
              textAlign: "left",
            }}
            onClick={handleLogout}
          >
            <LogOutIcon size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="cp-admin-main">
        <header className="cp-admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="fa-btn-ghost cp-admin-mobile-btn"
              style={{ padding: "8px 12px", fontSize: 12 }}
              onClick={() => setSidebarOpen((o) => !o)}
            >
              {sidebarOpen ? "Close Menu" : "Menu"}
            </button>
            <div style={{ fontSize: 13.5, color: "var(--fa-muted)" }}>
              Flamingoaura Recruitment Operations
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Link
              to="/admin/jobs/create"
              className="fa-btn-primary"
              style={{ padding: "8px 14px", fontSize: 12 }}
            >
              <PlusIcon size={14} />
              <span>New Job</span>
            </Link>
          </div>
        </header>

        <main className="cp-admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
