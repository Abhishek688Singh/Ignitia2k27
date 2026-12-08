import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { AxiosError } from "axios";
import {
  getEvents,
  getMyRegisteredEvents,
  registerForEvent,
} from "../api/events";
import { createOrder, type CreateOrderData } from "../api/payments";
import { useAuth } from "../context/AuthContext";
import EventCard from "../components/EventCard";
import EventFilters from "../components/EventFilters";
import PaymentModal from "../components/PaymentModal";
import type { ApiErrorResponse, Event, RegisteredEvent } from "../types";

interface EventsProps {
  goToPage?: (path: string) => void;
}

export default function Events({ goToPage }: EventsProps) {
  const { user, isAuthenticated, login, logout } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [myRegistrations, setMyRegistrations] = useState<RegisteredEvent[]>([]);
  const [activePayment, setActivePayment] = useState<{
    event: Event;
    order: CreateOrderData;
  } | null>(null);

  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedDay, setSelectedDay] = useState<"all" | 1 | 2>("all");

  // Compact sign-in state for quick testing of protected registration
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const registeredEventIds = useMemo(
    () => new Set(myRegistrations.map((e) => e.id)),
    [myRegistrations]
  );

  const loadMyRegistrations = useCallback(async () => {
    if (!isAuthenticated) {
      setMyRegistrations([]);
      return;
    }
    try {
      const data = await getMyRegisteredEvents();
      setMyRegistrations(data);
    } catch {
      // Handled by axios interceptor if 401
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadMyRegistrations();
  }, [loadMyRegistrations]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getEvents()
      .then((data) => {
        if (mounted) {
          setEvents(data);
          setError(null);
        }
      })
      .catch(() => {
        if (mounted) {
          setError("Failed to load events. Please ensure the backend is running.");
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const eventTypes = useMemo(() => {
    return Array.from(new Set(events.map((e) => e.type))).sort();
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      if (selectedType !== "all" && event.type !== selectedType) {
        return false;
      }
      if (selectedDay !== "all" && event.day !== selectedDay) {
        return false;
      }
      return true;
    });
  }, [events, selectedType, selectedDay]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      await login(studentId, password);
      setStudentId("");
      setPassword("");
    } catch (err) {
      const axiosErr = err as AxiosError<ApiErrorResponse>;
      setAuthError(
        axiosErr.response?.data?.error?.message || "Login failed"
      );
    }
  };

  const handleRegister = async (event: Event) => {
    setStatusMessage(null);
    if (!isAuthenticated) {
      setStatusMessage("Please sign in above to register for an event.");
      return;
    }

    setRegisteringId(event.id);
    try {
      if (event.isPaid) {
        const order = await createOrder(event.id);
        setActivePayment({ event, order });
      } else {
        await registerForEvent(event.id);
        await loadMyRegistrations();
        setStatusMessage(`Registered for ${event.name}!`);
      }
    } catch (err) {
      const axiosErr = err as AxiosError<ApiErrorResponse>;
      const msg =
        axiosErr.response?.data?.error?.message ||
        "Unable to start registration. Please try again.";
      setStatusMessage(msg);
    } finally {
      setRegisteringId(null);
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#0b0b10",
        color: "#f5f0e6",
        padding: "2.5rem clamp(1.25rem, 4vw, 4rem)",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1120px", margin: "0 auto" }}>
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "2rem",
          }}
        >
          <div>
            <button
              type="button"
              onClick={() => (goToPage ? goToPage("/") : (window.location.href = "/"))}
              style={{
                background: "transparent",
                border: "none",
                color: "#e09f3e",
                cursor: "pointer",
                fontSize: "0.9rem",
                marginBottom: "0.5rem",
              }}
            >
              ← Back to Home
            </button>
            <h1 style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)" }}>
              IGNITIA 2K27 — Events
            </h1>
          </div>

          {isAuthenticated && user ? (
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <span style={{ fontSize: "0.9rem", color: "#d4d2dc" }}>
                Signed in as <strong>{user.student_name}</strong> ({user.student_id})
              </span>
              <button
                type="button"
                onClick={logout}
                style={{
                  padding: "0.45rem 0.9rem",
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
            <form
              onSubmit={handleLogin}
              style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}
            >
              <input
                type="text"
                placeholder="Student ID"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
                style={{
                  padding: "0.45rem 0.75rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: "#16161d",
                  color: "#f5f0e6",
                  width: "120px",
                }}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  padding: "0.45rem 0.75rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: "#16161d",
                  color: "#f5f0e6",
                  width: "120px",
                }}
              />
              <button
                type="submit"
                style={{
                  padding: "0.45rem 0.9rem",
                  borderRadius: "8px",
                  border: "none",
                  background: "#e09f3e",
                  color: "#0e0e12",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => (goToPage ? goToPage("/register") : (window.location.href = "/register"))}
                style={{
                  padding: "0.45rem 0.9rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: "transparent",
                  color: "#f5f0e6",
                  cursor: "pointer",
                }}
              >
                Register
              </button>
            </form>
          )}
        </header>

        {authError && (
          <p style={{ color: "#ff6b6b", marginBottom: "1rem" }}>{authError}</p>
        )}

        {statusMessage && (
          <div
            style={{
              marginBottom: "1.25rem",
              padding: "0.85rem 1rem",
              borderRadius: "10px",
              background: "rgba(224, 159, 62, 0.14)",
              border: "1px solid rgba(224, 159, 62, 0.35)",
              color: "#f5f0e6",
            }}
          >
            {statusMessage}
          </div>
        )}

        {isAuthenticated && (
          <section
            style={{
              marginBottom: "2rem",
              padding: "1.25rem",
              borderRadius: "14px",
              background: "rgba(255, 255, 255, 0.03)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
            }}
          >
            <h2 style={{ fontSize: "1.15rem", marginBottom: "0.75rem" }}>
              My Registered Events ({myRegistrations.length})
            </h2>
            {myRegistrations.length === 0 ? (
              <p style={{ color: "#b8b5c0", fontSize: "0.9rem" }}>
                You haven&apos;t registered for any events yet.
              </p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                  gap: "0.9rem",
                }}
              >
                {myRegistrations.map((reg) => (
                  <div
                    key={reg.id}
                    style={{
                      padding: "0.9rem 1rem",
                      borderRadius: "10px",
                      background: "rgba(224, 159, 62, 0.08)",
                      border: "1px solid rgba(224, 159, 62, 0.25)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "0.35rem",
                      }}
                    >
                      <strong style={{ fontSize: "0.98rem" }}>{reg.name}</strong>
                      <span style={{ fontSize: "0.78rem", color: "#4ade80" }}>
                        Registered
                      </span>
                    </div>
                    <p style={{ fontSize: "0.82rem", color: "#b8b5c0" }}>
                      {reg.type} · Day {reg.day} · ₹{reg.price}
                    </p>
                    {reg.orderId && (
                      <p
                        style={{
                          fontSize: "0.75rem",
                          color: "#9c99a6",
                          marginTop: "0.35rem",
                        }}
                      >
                        Order: {reg.orderId}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <EventFilters
          types={eventTypes}
          selectedType={selectedType}
          selectedDay={selectedDay}
          onTypeChange={setSelectedType}
          onDayChange={setSelectedDay}
        />

        {loading && <p style={{ color: "#b8b5c0" }}>Loading events...</p>}
        {error && <p style={{ color: "#ff6b6b" }}>{error}</p>}

        {!loading && !error && filteredEvents.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "3rem 1rem",
              borderRadius: "14px",
              border: "1px dashed rgba(255, 255, 255, 0.18)",
              color: "#b8b5c0",
            }}
          >
            No events match the selected filters.
          </div>
        )}

        {!loading && !error && filteredEvents.length > 0 && (
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "1.25rem",
            }}
          >
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onRegister={handleRegister}
                registeringId={registeringId}
                isRegistered={registeredEventIds.has(event.id)}
              />
            ))}
          </section>
        )}

        {activePayment && (
          <PaymentModal
            event={activePayment.event}
            order={activePayment.order}
            onSuccess={async (paidEvent) => {
              await loadMyRegistrations();
              setStatusMessage(`Payment verified! Registered for ${paidEvent.name}.`);
              setActivePayment(null);
            }}
            onClose={(msg) => {
              if (msg) setStatusMessage(msg);
              setActivePayment(null);
            }}
          />
        )}
      </div>
    </main>
  );
}
