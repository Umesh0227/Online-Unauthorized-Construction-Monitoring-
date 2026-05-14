import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e) => {
    e?.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5001/api/auth/login", {
        email,
        password,
      });
      login(res.data.user, res.data.token);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="gw-login-bg">
      {/* Grid background */}
      <div className="gw-grid-bg" />

      {/* Left Branding Panel */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "4rem",
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "3rem" }}>
          <div
            style={{
              width: 52,
              height: 52,
              background: "var(--gw-gradient-brand)",
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.6rem",
              boxShadow: "0 8px 24px rgba(59,130,246,0.4)",
            }}
            className="gw-pulse-glow"
          >
            🛰️
          </div>
          <div>
            <div
              style={{
                fontSize: "1.6rem",
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
              className="gw-text-gradient"
            >
              GridWatch
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--gw-text-muted)", letterSpacing: "0.12em", textTransform: "uppercase" }}>
              Gov. Infrastructure Monitoring
            </div>
          </div>
        </div>

        {/* Tagline */}
        <h1
          style={{
            fontSize: "2.8rem",
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: "-0.03em",
            maxWidth: 480,
            marginBottom: "1.25rem",
          }}
        >
          Satellite Intelligence
          <br />
          <span className="gw-text-gradient">for India's Grid</span>
        </h1>

        <p style={{ color: "var(--gw-text-secondary)", maxWidth: 400, lineHeight: 1.75, fontSize: "0.95rem" }}>
          Real-time satellite-based change detection and infrastructure
          monitoring for authorized government personnel.
        </p>

        {/* Feature Pills */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginTop: "2.5rem" }}>
          {["🛡️ Secure Access", "🗺️ Live Map View", "📡 AI Detection", "📊 Analytics"].map((f) => (
            <span
              key={f}
              style={{
                background: "rgba(59,130,246,0.08)",
                border: "1px solid rgba(59,130,246,0.2)",
                borderRadius: 20,
                padding: "0.35rem 0.9rem",
                fontSize: "0.8rem",
                color: "var(--gw-text-secondary)",
              }}
            >
              {f}
            </span>
          ))}
        </div>

        {/* Disclaimer */}
        <div
          style={{
            marginTop: "auto",
            paddingTop: "3rem",
            fontSize: "0.72rem",
            color: "var(--gw-text-muted)",
            lineHeight: 1.6,
          }}
        >
          🔒 RESTRICTED SYSTEM — For authorized government officials only.<br />
          Unauthorized access is a criminal offence under IT Act 2000.
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div
        style={{
          width: 480,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          position: "relative",
          zIndex: 2,
          borderLeft: "1px solid var(--gw-border)",
          background: "rgba(6,13,26,0.6)",
          backdropFilter: "blur(20px)",
        }}
      >
        <div className="gw-login-panel" style={{ maxWidth: "100%", width: "100%" }}>
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <div
              style={{
                width: 56,
                height: 56,
                background: "var(--gw-gradient-brand)",
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.5rem",
                margin: "0 auto 1rem",
                boxShadow: "0 8px 24px rgba(59,130,246,0.35)",
              }}
            >
              🔐
            </div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              Secure Login
            </h2>
            <p style={{ color: "var(--gw-text-secondary)", fontSize: "0.85rem" }}>
              Enter your official credentials to access the system
            </p>
          </div>

          {/* Classification Banner */}
          <div
            style={{
              background: "rgba(245,158,11,0.08)",
              border: "1px solid rgba(245,158,11,0.2)",
              borderRadius: 8,
              padding: "0.6rem 1rem",
              marginBottom: "1.5rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.78rem",
              color: "#fcd34d",
            }}
          >
            <span>⚠️</span>
            <span style={{ fontWeight: 600 }}>CLASSIFIED SYSTEM</span>
            <span style={{ color: "var(--gw-text-muted)", marginLeft: "auto" }}>
              GOI RESTRICTED
            </span>
          </div>

          {/* Error */}
          {error && (
            <div className="gw-alert gw-alert-error" style={{ marginBottom: "1.25rem" }}>
              <span>⛔</span> {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
            <div>
              <label className="gw-label">Official Email</label>
              <input
                id="login-email"
                type="email"
                className="gw-input"
                placeholder="officer@ministry.gov.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="gw-label">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="gw-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoComplete="current-password"
                  style={{ paddingRight: "2.8rem" }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute", right: "0.75rem", top: "50%",
                    transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer",
                    fontSize: "1rem", color: "var(--gw-text-muted)",
                    transition: "color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--gw-text-secondary)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--gw-text-muted)")}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              className="gw-btn gw-btn-primary"
              disabled={loading}
              style={{
                width: "100%",
                justifyContent: "center",
                padding: "0.85rem",
                fontSize: "0.95rem",
                fontWeight: 600,
                marginTop: "0.5rem",
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? (
                <>
                  <div
                    style={{
                      width: 18, height: 18,
                      border: "2px solid rgba(255,255,255,0.3)",
                      borderTopColor: "#fff",
                      borderRadius: "50%",
                      animation: "spin 0.7s linear infinite",
                    }}
                  />
                  Authenticating…
                </>
              ) : (
                <>🔐 Access System</>
              )}
            </button>
          </form>

          <div className="gw-divider" />

          <p style={{ textAlign: "center", fontSize: "0.78rem", color: "var(--gw-text-muted)" }}>
            Access issues? Contact your system administrator.
          </p>
        </div>
      </div>
    </div>
  );
}