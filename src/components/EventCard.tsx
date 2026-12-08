import type { Event } from "../types";

export default function EventCard({
  event,
  onRegister,
  registeringId,
  isRegistered = false,
}: {
  event: Event;
  onRegister: (event: Event) => void;
  registeringId: string | null;
  isRegistered?: boolean;
}) {
  const isSubmitting = registeringId === event.id;
  const label = isRegistered
    ? "Registered"
    : !event.isOpen
    ? "Closed"
    : isSubmitting
    ? "Processing..."
    : event.isPaid
    ? "Register & Pay"
    : "Register";

  return (
    <article
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "1.5rem",
        borderRadius: "14px",
        background: "rgba(255, 255, 255, 0.04)",
        border: "1px solid rgba(255, 255, 255, 0.12)",
        gap: "1rem",
      }}
    >
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
          <span
            style={{
              padding: "0.25rem 0.65rem",
              borderRadius: "999px",
              fontSize: "0.75rem",
              fontWeight: 600,
              textTransform: "uppercase",
              background: "rgba(224, 159, 62, 0.18)",
              color: "#e09f3e",
            }}
          >
            {event.type}
          </span>
          <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
            <span
              style={{
                padding: "0.25rem 0.6rem",
                borderRadius: "999px",
                fontSize: "0.72rem",
                fontWeight: 600,
                background: event.isOpen ? "rgba(74, 222, 128, 0.14)" : "rgba(248, 113, 113, 0.14)",
                color: event.isOpen ? "#4ade80" : "#f87171",
              }}
            >
              {event.isOpen ? "Open" : "Closed"}
            </span>
            <span
              style={{
                padding: "0.25rem 0.65rem",
                borderRadius: "999px",
                fontSize: "0.75rem",
                background: "rgba(255, 255, 255, 0.08)",
                color: "#d4d2dc",
              }}
            >
              Day {event.day}
            </span>
          </div>
        </div>

        <h2 style={{ marginTop: "0.9rem", marginBottom: "0.5rem", fontSize: "1.25rem", color: "#f5f0e6" }}>
          {event.name}
        </h2>
        <p style={{ fontSize: "0.92rem", lineHeight: 1.55, color: "#b8b5c0" }}>
          {event.description}
        </p>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: "0.9rem",
          borderTop: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <span style={{ fontSize: "0.95rem", fontWeight: 600, color: "#f5f0e6" }}>₹{event.price}</span>
        <button
          type="button"
          disabled={!event.isOpen || isSubmitting || isRegistered}
          onClick={() => onRegister(event)}
          style={{
            padding: "0.5rem 1rem",
            borderRadius: "8px",
            border: "none",
            background: event.isOpen ? "#e09f3e" : "rgba(255, 255, 255, 0.12)",
            color: event.isOpen ? "#0e0e12" : "#9c99a6",
            fontWeight: 600,
            fontSize: "0.88rem",
            cursor: !event.isOpen ? "not-allowed" : isSubmitting ? "wait" : "pointer",
            opacity: isSubmitting ? 0.7 : 1,
          }}
        >
          {label}
        </button>
      </div>
    </article>
  );
}
