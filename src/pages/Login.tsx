import { useState, type CSSProperties, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { useAuth } from "../context/AuthContext";
import type { ApiErrorResponse } from "../types";

interface LoginProps {
  goToPage?: (path: string) => void;
}

const pageStyle: CSSProperties = {
  minHeight: "100vh",
  background: "#0b0b10",
  color: "#f5f0e6",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "2rem 1.25rem",
  fontFamily: "system-ui, -apple-system, sans-serif",
};

const cardStyle: CSSProperties = {
  width: "100%",
  maxWidth: "420px",
  padding: "2rem",
  borderRadius: "16px",
  background: "rgba(255, 255, 255, 0.04)",
  border: "1px solid rgba(255, 255, 255, 0.12)",
};

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "0.7rem 0.9rem",
  borderRadius: "8px",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  background: "#16161d",
  color: "#f5f0e6",
  fontSize: "0.95rem",
  marginTop: "0.4rem",
};

export default function Login({ goToPage }: LoginProps) {
  const navigate = useNavigate();
  const { login, isAuthenticated, user, logout } = useAuth();

  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nav = (path: string) => {
    if (goToPage) {
      goToPage(path);
    } else {
      navigate(path);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(studentId.trim(), password);
      nav("/events");
    } catch (err) {
      const axiosErr = err as AxiosError<ApiErrorResponse>;
      setError(
        axiosErr.response?.data?.error?.message ||
          "Invalid credentials. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main style={pageStyle}>
      <div style={cardStyle}>
        <button
          type="button"
          onClick={() => nav("/events")}
          style={{
            background: "transparent",
            border: "none",
            color: "#e09f3e",
            cursor: "pointer",
            fontSize: "0.9rem",
            marginBottom: "1rem",
          }}
        >
          ← Back to Events
        </button>

        <h1 style={{ fontSize: "1.75rem", marginBottom: "0.4rem" }}>Sign In</h1>
        <p style={{ color: "#b8b5c0", fontSize: "0.92rem", marginBottom: "1.5rem" }}>
          Sign in with your IGNITIA 2K27 student credentials.
        </p>

        {isAuthenticated && user ? (
          <div style={{ display: "grid", gap: "1rem" }}>
            <p style={{ color: "#d4d2dc" }}>
              Signed in as <strong>{user.student_name}</strong> ({user.student_id}).
            </p>
            <button
              type="button"
              onClick={() => nav("/events")}
              style={{
                padding: "0.75rem",
                borderRadius: "8px",
                border: "none",
                background: "#e09f3e",
                color: "#0e0e12",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Go to Events
            </button>
            <button
              type="button"
              onClick={logout}
              style={{
                padding: "0.7rem",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.2)",
                background: "transparent",
                color: "#f5f0e6",
                cursor: "pointer",
              }}
            >
              Logout
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem" }}>
            {error && (
              <div
                style={{
                  padding: "0.75rem 0.9rem",
                  borderRadius: "8px",
                  background: "rgba(248, 113, 113, 0.14)",
                  border: "1px solid rgba(248, 113, 113, 0.35)",
                  color: "#fca5a5",
                  fontSize: "0.9rem",
                }}
              >
                {error}
              </div>
            )}

            <label style={{ fontSize: "0.9rem", color: "#d4d2dc" }}>
              Student ID
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. 1234"
                required
                style={inputStyle}
              />
            </label>

            <label style={{ fontSize: "0.9rem", color: "#d4d2dc" }}>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                style={inputStyle}
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              style={{
                marginTop: "0.5rem",
                padding: "0.75rem",
                borderRadius: "8px",
                border: "none",
                background: "#e09f3e",
                color: "#0e0e12",
                fontWeight: 600,
                fontSize: "0.95rem",
                cursor: submitting ? "wait" : "pointer",
                opacity: submitting ? 0.75 : 1,
              }}
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>

            <p
              style={{
                textAlign: "center",
                fontSize: "0.9rem",
                color: "#b8b5c0",
                marginTop: "0.5rem",
              }}
            >
              New here?{" "}
              <button
                type="button"
                onClick={() => nav("/register")}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#e09f3e",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                }}
              >
                Create an account
              </button>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
