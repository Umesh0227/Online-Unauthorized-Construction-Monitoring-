import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/", icon: "📊", label: "Dashboard", end: true },
  { to: "/map", icon: "🗺️", label: "Map View" },
  { to: "/reports", icon: "🚨", label: "Reports" },
  { to: "/uploads", icon: "📂", label: "Uploads" },
];

const adminItems = [
  { to: "/admin", icon: "⚙️", label: "User Management" },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "??";

  return (
    <aside className="gw-sidebar">
      {/* ── Logo ── */}
      <div className="gw-sidebar-logo">
        <div className="gw-sidebar-logo-icon">🛰️</div>
        <div>
          <div
            style={{
              fontWeight: 800,
              fontSize: "1.05rem",
              letterSpacing: "-0.01em",
            }}
            className="gw-text-gradient"
          >
            GridWatch
          </div>
          <div
            style={{
              fontSize: "0.62rem",
              color: "var(--gw-text-muted)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            GOI Monitoring System
          </div>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav className="gw-sidebar-nav">
        <div className="gw-sidebar-section">Navigation</div>

        {navItems.map(({ to, icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `gw-sidebar-link${isActive ? " active" : ""}`
            }
          >
            <span className="gw-nav-icon">{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}

        {/* Admin-only section */}
        {isAdmin && (
          <>
            <div className="gw-sidebar-section" style={{ marginTop: "1rem" }}>
              Administration
            </div>
            {adminItems.map(({ to, icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `gw-sidebar-link${isActive ? " active" : ""}`
                }
              >
                <span className="gw-nav-icon">{icon}</span>
                <span>{label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* ── User Info + Logout ── */}
      <div
        style={{
          padding: "1rem 0.75rem",
          borderTop: "1px solid var(--gw-border)",
        }}
      >
        {/* User Card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.75rem 0.9rem",
            background: "rgba(59,130,246,0.06)",
            borderRadius: "var(--gw-radius-sm)",
            border: "1px solid var(--gw-border)",
            marginBottom: "0.75rem",
          }}
        >
          <div className="gw-avatar">{initials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: "0.82rem",
                fontWeight: 600,
                color: "var(--gw-text-primary)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {user?.name || "Unknown"}
            </div>
            <div style={{ marginTop: "0.2rem" }}>
              <span className={`gw-badge gw-badge-${user?.role}`}>
                {user?.role === "admin" ? "👑 Admin" : "🪪 Officer"}
              </span>
            </div>
          </div>
        </div>

        {/* Logout */}
        <button
          id="sidebar-logout"
          onClick={handleLogout}
          className="gw-btn gw-btn-danger"
          style={{ width: "100%", justifyContent: "center" }}
        >
          🚪 Sign Out
        </button>
      </div>
    </aside>
  );
}