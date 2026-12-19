import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Navigate, useLocation } from "react-router-dom";
import {
  isSupabaseConfigured,
  supabase,
} from "../../../lib/supabaseClient";

const AdminAuthContext = createContext({
  session: null,
  adminProfile: null,
  isAdmin: false,
  loading: true,
  authError: "",
  signIn: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function AdminAuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [adminProfile, setAdminProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const fetchAdminProfile = useCallback(async (user) => {
    if (!supabase || !user) {
      setAdminProfile(null);
      return null;
    }

    const { data, error } = await supabase
      .from("admin_profiles")
      .select("id, email, full_name, role, is_active, created_at")
      .eq("id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data) {
      setAdminProfile(null);
      return null;
    }

    setAdminProfile(data);
    return data;
  }, []);

  useEffect(() => {
    let active = true;

    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    supabase.auth
      .getSession()
      .then(async ({ data: { session: currentSession } }) => {
        if (!active) return;
        setSession(currentSession || null);
        if (currentSession?.user) {
          await fetchAdminProfile(currentSession.user);
        } else {
          setAdminProfile(null);
        }
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!active) return;
      setSession(nextSession || null);
      if (nextSession?.user) {
        await fetchAdminProfile(nextSession.user);
      } else {
        setAdminProfile(null);
      }
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, [fetchAdminProfile]);

  const signIn = useCallback(
    async ({ email, password }) => {
      if (!supabase) {
        throw new Error(
          "Supabase environment variables are not configured yet."
        );
      }
      setAuthError("");
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw new Error(error.message || "Invalid email or password.");
      }

      const profile = await fetchAdminProfile(data.user);
      if (!profile) {
        await supabase.auth.signOut();
        throw new Error(
          "Access denied: this account is not an active Career Portal administrator."
        );
      }

      setSession(data.session);
      return profile;
    },
    [fetchAdminProfile]
  );

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setAdminProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user) {
      return fetchAdminProfile(session.user);
    }
    return null;
  }, [session, fetchAdminProfile]);

  const isAdmin = Boolean(session?.user && adminProfile?.is_active);

  return (
    <AdminAuthContext.Provider
      value={{
        session,
        adminProfile,
        isAdmin,
        loading,
        authError,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}

export function AdminProtectedRoute({ children }) {
  const { isAdmin, loading } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="cp-login-wrap">
        <div className="cp-login-card" style={{ textAlign: "center" }}>
          <div className="fa-kicker">Verifying Admin Session</div>
          <p className="fa-card-text">Checking server-side permissions...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}
