// ─── OAuth Callback Handler ────────────────────────────────────────────────────
// Supabase redirects here after Google / Microsoft OAuth completes.
// We exchange the code for a session, map it to our Session type, and navigate.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/lib/authContext";
import type { Session } from "@/types/auth";

function buildSession(supabaseSession: {
  access_token: string;
  expires_at?: number;
  user: { id: string; email?: string; user_metadata?: Record<string, string> };
}): Session {
  return {
    token: supabaseSession.access_token,
    user: {
      id: supabaseSession.user.id,
      email: supabaseSession.user.email,
      name:
        supabaseSession.user.user_metadata?.full_name ??
        supabaseSession.user.user_metadata?.name,
      role: "admin",
      orgId: "notchhr-000",
    },
    expiresAt: supabaseSession.expires_at
      ? new Date(supabaseSession.expires_at * 1000).toISOString()
      : null,
  };
}

export default function AuthCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      navigate("/auth/login?sso_error=not_configured", { replace: true });
      return;
    }

    // Supabase handles the PKCE code exchange automatically when getSession() is called
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError || !data.session) {
        // Check for error in URL (e.g. provider_disabled, access_denied)
        const params = new URLSearchParams(window.location.hash.slice(1));
        const urlErr = params.get("error_description") ?? params.get("error");
        const msg = urlErr ?? sessionError?.message ?? "OAuth sign-in failed.";
        setError(msg);
        setTimeout(() => {
          navigate(`/auth/login?sso_error=${encodeURIComponent(msg)}`, { replace: true });
        }, 2500);
        return;
      }

      login(buildSession(data.session));
      navigate("/dashboard", { replace: true });
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        fontFamily: "'Poppins', sans-serif",
        gap: 16,
      }}
    >
      <style>{`@keyframes nthr-spin{to{transform:rotate(360deg)}}`}</style>
      {error ? (
        <p style={{ fontSize: 14, color: "#5E5873", maxWidth: 320, textAlign: "center" }}>
          {error}
          <br />
          <span style={{ fontSize: 12, color: "#9e9aae" }}>Returning to sign-in…</span>
        </p>
      ) : (
        <>
          <div
            style={{
              width: 36,
              height: 36,
              border: "4px solid #e0d9f5",
              borderTopColor: "#440F7C",
              borderRadius: "50%",
              animation: "nthr-spin 0.8s linear infinite",
            }}
          />
          <p style={{ fontSize: 13, color: "#9e9aae" }}>Completing sign-in…</p>
        </>
      )}
    </div>
  );
}
