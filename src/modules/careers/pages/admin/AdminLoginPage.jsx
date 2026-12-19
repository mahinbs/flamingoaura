import React, { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { isSupabaseConfigured } from "../../../../lib/supabaseClient";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { ShieldIcon } from "../../components/CareerIcons";
import "../../styles/careers-portal.css";

function AdminLoginPage() {
  const { isAdmin, loading, signIn } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/admin/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!loading && isAdmin) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signIn({ email, password });
      toast.success("Welcome to Flamingoaura HR Admin Console.");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err.message || "Authentication failed.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cp-login-wrap">
      <div className="cp-login-card">
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <img
            src="/logo-mark.png"
            alt="Flamingoaura"
            style={{ height: 42, width: "auto" }}
          />
          <div>
            <div className="fa-kicker" style={{ marginBottom: 2 }}>
              <ShieldIcon size={13} />
              <span>Restricted Access</span>
            </div>
            <h1
              style={{
                fontFamily: "var(--fa-font-display)",
                fontSize: 22,
                fontWeight: 700,
                margin: 0,
              }}
            >
              Career Portal Admin Login
            </h1>
          </div>
        </div>

        <p className="fa-card-text" style={{ fontSize: 14, marginBottom: 22 }}>
          Sign in with an authorized administrator account provisioned in
          Supabase Auth and verified in <code>admin_profiles</code>. Public
          registration is disabled.
        </p>

        {!isSupabaseConfigured && (
          <div className="cp-alert cp-alert--warning" style={{ marginBottom: 18 }}>
            Supabase is not configured yet. Add{" "}
            <code>REACT_APP_SUPABASE_URL</code> and{" "}
            <code>REACT_APP_SUPABASE_ANON_KEY</code> to <code>.env.local</code>{" "}
            and run the SQL migrations first.
          </div>
        )}

        {error && (
          <div className="cp-alert cp-alert--danger" style={{ marginBottom: 18 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="fa-input-group">
            <label className="fa-label" htmlFor="admin-login-email">
              Administrator Email
            </label>
            <input
              id="admin-login-email"
              type="email"
              className="fa-input"
              required
              autoComplete="email"
              placeholder="admin@flamingoaura.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="fa-input-group">
            <label className="fa-label" htmlFor="admin-login-password">
              Password
            </label>
            <input
              id="admin-login-password"
              type="password"
              className="fa-input"
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !isSupabaseConfigured}
            className="fa-btn-primary"
            style={{ width: "100%", justifyContent: "center", marginBottom: 14 }}
          >
            <span>{submitting ? "Authenticating..." : "Sign In to Admin Portal"}</span>
          </button>
        </form>

        <div style={{ textAlign: "center" }}>
          <Link
            to="/careers"
            style={{ fontSize: 13.5, color: "var(--fa-cyan)", textDecoration: "none" }}
          >
            ← Return to Public Careers Portal
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminLoginPage;
