import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const StatCard = ({ icon, label, value, color, onClick, subtitle }) => (
  <div
    className="gw-stat-card"
    onClick={onClick}
    style={{ cursor: onClick ? "pointer" : "default" }}
  >
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1rem" }}>
      <div
        style={{
          width: 44,
          height: 44,
          background: `${color}22`,
          borderRadius: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.3rem",
          border: `1px solid ${color}33`,
        }}
      >
        {icon}
      </div>
      {onClick && (
        <span style={{ fontSize: "0.7rem", color: "var(--gw-text-muted)", marginTop: "0.25rem" }}>
          View →
        </span>
      )}
    </div>
    <div style={{ fontSize: "2rem", fontWeight: 800, color: color, lineHeight: 1, marginBottom: "0.3rem" }}>
      {value}
    </div>
    <div style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--gw-text-secondary)" }}>{label}</div>
    {subtitle && (
      <div style={{ fontSize: "0.72rem", color: "var(--gw-text-muted)", marginTop: "0.25rem" }}>{subtitle}</div>
    )}
  </div>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState({ total: 0, suspicious: 0, safe: 0 });
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, activityRes] = await Promise.all([
          axios.get("http://localhost:5001/api/images/stats"),
          axios.get("http://localhost:5001/api/images"),
        ]);
        setStats(statsRes.data);
        setActivity(activityRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  if (loading) {
    return (
      <div className="gw-loading-screen" style={{ minHeight: "60vh" }}>
        <div className="gw-spinner" />
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.4rem" }}>
          <span style={{ fontSize: "1.5rem" }}>👋</span>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 700, color: "var(--gw-text-primary)" }}>
            {greeting},{" "}
            <span className="gw-text-gradient">
              {user?.name?.split(" ")[0] || "Officer"}
            </span>
          </h1>
        </div>
        <p style={{ color: "var(--gw-text-muted)", fontSize: "0.875rem" }}>
          Here's what's happening across all monitored grid zones.
        </p>
      </div>

      {/* Stat Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1.25rem",
          marginBottom: "2rem",
        }}
      >
        <StatCard
          icon="🗺️"
          label="Total Monitored Areas"
          value={stats.total}
          color="#60a5fa"
          subtitle="Active grid zones"
        />
        <StatCard
          icon="✅"
          label="Safe Areas"
          value={stats.safe}
          color="#10b981"
          subtitle="No change detected"
        />
        <StatCard
          icon="🚨"
          label="Suspicious Areas"
          value={stats.suspicious}
          color="#ef4444"
          onClick={() => navigate("/map", { state: { showSuspicious: true } })}
          subtitle="Click to view on map"
        />
        <StatCard
          icon="🕐"
          label="Last Updated"
          value={new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
          color="#f59e0b"
          subtitle={new Date().toLocaleDateString("en-IN")}
        />
      </div>

      {/* Action Button */}
      <button
        onClick={() => navigate("/map")}
        className="gw-btn gw-btn-primary"
        style={{ marginBottom: "2rem", padding: "0.75rem 1.5rem" }}
      >
        🗺️ Open Monitoring Map →
      </button>

      {/* Recent Activity */}
      <div className="gw-card" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
          <div>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.2rem" }}>
              Recent Activity
            </h2>
            <p style={{ fontSize: "0.78rem", color: "var(--gw-text-muted)" }}>
              Latest scan results from monitored grid zones
            </p>
          </div>
          <span className="gw-badge gw-badge-active">● Live</span>
        </div>

        {activity.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "var(--gw-text-muted)" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>📭</div>
            <p>No activity records yet. Upload images to begin monitoring.</p>
          </div>
        ) : (
          <table className="gw-table">
            <thead>
              <tr>
                <th>Grid Zone</th>
                <th>Status</th>
                <th>Detected At</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {activity.slice(0, 8).map((item) => (
                <tr key={item._id}>
                  <td>
                    <span style={{ fontFamily: "var(--gw-mono)", fontSize: "0.82rem", color: "var(--gw-text-primary)" }}>
                      {item.gridId}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`gw-badge ${
                        item.status?.includes("Suspicious")
                          ? "gw-badge-danger"
                          : "gw-badge-active"
                      }`}
                    >
                      {item.status?.includes("Suspicious") ? "⚠️ Suspicious" : "✅ Safe"}
                    </span>
                  </td>
                  <td style={{ color: "var(--gw-text-muted)", fontSize: "0.78rem" }}>
                    {new Date(item.uploadedAt).toLocaleDateString("en-IN")}
                  </td>
                  <td style={{ color: "var(--gw-text-muted)", fontSize: "0.78rem" }}>
                    {new Date(item.uploadedAt).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}