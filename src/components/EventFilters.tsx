import type { CSSProperties } from "react";

interface EventFiltersProps {
  types: string[];
  selectedType: string;
  selectedDay: "all" | 1 | 2;
  onTypeChange: (type: string) => void;
  onDayChange: (day: "all" | 1 | 2) => void;
}

const containerStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "1rem",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: "2rem",
  padding: "1rem 1.25rem",
  borderRadius: "12px",
  background: "rgba(255, 255, 255, 0.04)",
  border: "1px solid rgba(255, 255, 255, 0.12)",
};

const selectStyle: CSSProperties = {
  padding: "0.55rem 0.9rem",
  borderRadius: "8px",
  background: "#16161d",
  color: "#f5f0e6",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  fontSize: "0.95rem",
  cursor: "pointer",
};

const dayGroupStyle: CSSProperties = {
  display: "flex",
  gap: "0.5rem",
  alignItems: "center",
};

export default function EventFilters({
  types,
  selectedType,
  selectedDay,
  onTypeChange,
  onDayChange,
}: EventFiltersProps) {
  const days: Array<{ label: string; value: "all" | 1 | 2 }> = [
    { label: "All Days", value: "all" },
    { label: "Day 1", value: 1 },
    { label: "Day 2", value: 2 },
  ];

  return (
    <div style={containerStyle}>
      <label style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <span style={{ fontSize: "0.9rem", color: "#b8b5c0" }}>Category</span>
        <select
          aria-label="Filter by event type"
          value={selectedType}
          onChange={(e) => onTypeChange(e.target.value)}
          style={selectStyle}
        >
          <option value="all">All Types</option>
          {types.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>

      <div style={dayGroupStyle} role="group" aria-label="Filter by day">
        {days.map((d) => {
          const isActive = selectedDay === d.value;
          return (
            <button
              key={String(d.value)}
              type="button"
              onClick={() => onDayChange(d.value)}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "8px",
                border: isActive
                  ? "1px solid #e09f3e"
                  : "1px solid rgba(255, 255, 255, 0.16)",
                background: isActive ? "#e09f3e" : "transparent",
                color: isActive ? "#0e0e12" : "#f5f0e6",
                fontWeight: isActive ? 600 : 400,
                fontSize: "0.9rem",
                cursor: "pointer",
              }}
            >
              {d.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
