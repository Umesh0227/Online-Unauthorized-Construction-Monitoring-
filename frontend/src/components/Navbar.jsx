import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAdmin } = useAuth();

  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const dateStr = now.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="gw-topbar">
      {/* Left: System Status */}
      <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span
            style={{
              width: 8,
              height: 8,
              background: "#10b981",
              borderRadius: "50%",
              display: "inline-block",
            }}
            className="blink"
          />
          <span style={{ fontSize: "0.78rem", color: "var(--gw-text-muted)", fontWeight: 500 }}>
            SYSTEM ONLINE
          </span>
        </div>

        <div
          style={{
            height: 16,
            width: 1,
            background: "var(--gw-border)",
          }}
        />

        <div style={{ fontSize: "0.78rem", color: "var(--gw-text-muted)" }}>
          {dateStr} — {timeStr}
        </div>
      </div>

      {/* Right: User info */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        {isAdmin && (
          <span className="gw-badge gw-badge-danger">
            🛡️ Admin Access
          </span>
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "0.1rem",
          }}
        >
          <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--gw-text-primary)" }}>
            {user?.name || "Officer"}
          </span>
          {user?.department && (
            <span style={{ fontSize: "0.7rem", color: "var(--gw-text-muted)" }}>
              {user.department}
            </span>
          )}
        </div>

        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: "var(--gw-accent-green)",
            boxShadow: "0 0 8px rgba(16,185,129,0.5)",
          }}
        />
      </div>
    </header>
  );
}