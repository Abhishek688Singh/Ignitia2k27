import { useState, type CSSProperties, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { useAuth } from "../context/AuthContext";
import type { ApiErrorResponse } from "../types";

interface RegisterProps {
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

export default function Register({ goToPage }: RegisterProps) {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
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
      await register(studentId.trim(), password, studentName.trim());
      nav("/events");
    } catch (err) {
      const axiosErr = err as AxiosError<ApiErrorResponse>;
      setError(
        axiosErr.response?.data?.error?.message ||
          "Registration failed. Please check your details."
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

        <h1 style={{ fontSize: "1.75rem", marginBottom: "0.4rem" }}>
          Create Account
        </h1>
        <p style={{ color: "#b8b5c0", fontSize: "0.92rem", marginBottom: "1.5rem" }}>
          Register for IGNITIA 2K27 events.
        </p>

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
              placeholder="e.g. 2027001"
              required
              style={inputStyle}
            />
          </label>

          <label style={{ fontSize: "0.9rem", color: "#d4d2dc" }}>
            Full Name
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Your name"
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
              placeholder="Choose a password"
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
            {submitting ? "Creating account..." : "Register"}
          </button>

          <p
            style={{
              textAlign: "center",
              fontSize: "0.9rem",
              color: "#b8b5c0",
              marginTop: "0.5rem",
            }}
          >
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => nav("/login")}
              style={{
                background: "transparent",
                border: "none",
                color: "#e09f3e",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "0.9rem",
              }}
            >
              Sign in
            </button>
          </p>
        </form>
      </div>
    </main>
  );
}
