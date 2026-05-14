import { useState, useEffect } from "react";
import axios from "axios";

export default function AdminPanel() {
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    employeeId: "",
  });

  const fetchOfficers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5001/api/admin/users");
      setOfficers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOfficers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      await axios.post("http://localhost:5001/api/admin/users", form);
      setSuccess(`✅ Officer account created for ${form.name}`);
      setForm({ name: "", email: "", password: "", department: "", employeeId: "" });
      setShowModal(false);
      fetchOfficers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create officer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5001/api/admin/users/${id}`);
      setSuccess("Officer account removed.");
      setDeleteConfirm(null);
      fetchOfficers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete officer.");
    }
  };

  const handleToggle = async (id) => {
    try {
      await axios.patch(`http://localhost:5001/api/admin/users/${id}/toggle`);
      fetchOfficers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to toggle status.");
    }
  };

  const handleFormChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.4rem" }}>
            <span style={{ fontSize: "1.5rem" }}>⚙️</span>
            <h1 style={{ fontSize: "1.6rem", fontWeight: 700 }}>
              User Management
            </h1>
          </div>
          <p style={{ color: "var(--gw-text-muted)", fontSize: "0.875rem" }}>
            Manage authorized government officers who can access GridWatch.
          </p>
        </div>
        <button
          id="create-officer-btn"
          className="gw-btn gw-btn-primary"
          onClick={() => { setShowModal(true); setError(""); setSuccess(""); }}
          style={{ padding: "0.75rem 1.4rem" }}
        >
          ＋ Create Officer Account
        </button>
      </div>

      {/* Alerts */}
      {success && (
        <div className="gw-alert gw-alert-success" style={{ marginBottom: "1.25rem" }}>
          {success}
          <button onClick={() => setSuccess("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "inherit" }}>✕</button>
        </div>
      )}
      {error && (
        <div className="gw-alert gw-alert-error" style={{ marginBottom: "1.25rem" }}>
          {error}
          <button onClick={() => setError("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "inherit" }}>✕</button>
        </div>
      )}

      {/* Stats Row */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap" }}>
        {[
          { label: "Total Officers", value: officers.length, color: "#60a5fa", icon: "👥" },
          { label: "Active", value: officers.filter((o) => o.isActive).length, color: "#10b981", icon: "✅" },
          { label: "Inactive", value: officers.filter((o) => !o.isActive).length, color: "#6b7280", icon: "⏸️" },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              flex: "1 1 140px",
              background: "var(--gw-gradient-card)",
              border: "1px solid var(--gw-border)",
              borderRadius: "var(--gw-radius-sm)",
              padding: "1rem 1.25rem",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
            }}
          >
            <span style={{ fontSize: "1.4rem" }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: "1.5rem", fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--gw-text-muted)" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Officers Table */}
      <div className="gw-card" style={{ padding: "1.5rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1.25rem" }}>
          Registered Officers
        </h2>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "3rem" }}>
            <div className="gw-spinner" />
          </div>
        ) : officers.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "var(--gw-text-muted)" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>👤</div>
            <p style={{ marginBottom: "0.5rem", fontWeight: 500 }}>No officers registered yet.</p>
            <p style={{ fontSize: "0.82rem" }}>Click "Create Officer Account" to add the first official.</p>
          </div>
        ) : (
          <table className="gw-table">
            <thead>
              <tr>
                <th>Officer</th>
                <th>Employee ID</th>
                <th>Department</th>
                <th>Status</th>
                <th>Joined</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {officers.map((officer) => (
                <tr key={officer._id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                      <div
                        style={{
                          width: 32, height: 32,
                          background: "var(--gw-gradient-brand)",
                          borderRadius: "50%",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "0.72rem", fontWeight: 700, color: "#fff",
                          flexShrink: 0,
                        }}
                      >
                        {officer.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: "var(--gw-text-primary)", fontSize: "0.875rem" }}>
                          {officer.name}
                        </div>
                        <div style={{ fontSize: "0.72rem", color: "var(--gw-text-muted)" }}>
                          {officer.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="gw-mono" style={{ fontSize: "0.8rem", color: "var(--gw-accent-cyan)" }}>
                      {officer.employeeId || "—"}
                    </span>
                  </td>
                  <td>{officer.department || "—"}</td>
                  <td>
                    <span className={`gw-badge ${officer.isActive ? "gw-badge-active" : "gw-badge-inactive"}`}>
                      {officer.isActive ? "● Active" : "⏸ Inactive"}
                    </span>
                  </td>
                  <td style={{ fontSize: "0.78rem" }}>
                    {new Date(officer.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                      <button
                        onClick={() => handleToggle(officer._id)}
                        className="gw-btn gw-btn-ghost"
                        style={{ padding: "0.35rem 0.7rem", fontSize: "0.78rem" }}
                        title={officer.isActive ? "Deactivate account" : "Activate account"}
                      >
                        {officer.isActive ? "⏸ Deactivate" : "▶ Activate"}
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(officer)}
                        className="gw-btn gw-btn-danger"
                        style={{ padding: "0.35rem 0.7rem", fontSize: "0.78rem" }}
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Officer Modal */}
      {showModal && (
        <div className="gw-modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="gw-modal">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
              <div>
                <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.2rem" }}>
                  Create Officer Account
                </h2>
                <p style={{ fontSize: "0.8rem", color: "var(--gw-text-muted)" }}>
                  New account will receive access to the monitoring system.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: "none", border: "none", color: "var(--gw-text-muted)", fontSize: "1.25rem", cursor: "pointer", lineHeight: 1 }}
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="gw-alert gw-alert-error" style={{ marginBottom: "1rem" }}>⛔ {error}</div>
            )}

            <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label className="gw-label">Full Name *</label>
                  <input
                    name="name"
                    className="gw-input"
                    placeholder="Rajan Kumar"
                    value={form.name}
                    onChange={handleFormChange}
                    required
                  />
                </div>
                <div>
                  <label className="gw-label">Employee ID</label>
                  <input
                    name="employeeId"
                    className="gw-input"
                    placeholder="GW-OFF-001"
                    value={form.employeeId}
                    onChange={handleFormChange}
                  />
                </div>
              </div>

              <div>
                <label className="gw-label">Official Email *</label>
                <input
                  name="email"
                  type="email"
                  className="gw-input"
                  placeholder="rajan@ministry.gov.in"
                  value={form.email}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div>
                <label className="gw-label">Department</label>
                <input
                  name="department"
                  className="gw-input"
                  placeholder="Ministry of Infrastructure"
                  value={form.department}
                  onChange={handleFormChange}
                />
              </div>

              <div>
                <label className="gw-label">Temporary Password *</label>
                <input
                  name="password"
                  type="password"
                  className="gw-input"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={handleFormChange}
                  required
                  minLength={6}
                />
              </div>

              <div className="gw-divider" style={{ margin: "0.25rem 0" }} />

              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="gw-btn gw-btn-ghost"
                >
                  Cancel
                </button>
                <button
                  id="submit-create-officer"
                  type="submit"
                  className="gw-btn gw-btn-primary"
                  disabled={submitting}
                  style={{ opacity: submitting ? 0.7 : 1 }}
                >
                  {submitting ? "Creating…" : "✓ Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="gw-modal-overlay" onClick={(e) => e.target === e.currentTarget && setDeleteConfirm(null)}>
          <div className="gw-modal" style={{ maxWidth: 420 }}>
            <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>⚠️</div>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.5rem" }}>
                Delete Officer Account?
              </h2>
              <p style={{ color: "var(--gw-text-secondary)", fontSize: "0.875rem" }}>
                This will permanently remove{" "}
                <strong style={{ color: "var(--gw-text-primary)" }}>{deleteConfirm.name}</strong>'s
                account. This action cannot be undone.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="gw-btn gw-btn-ghost"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm._id)}
                className="gw-btn"
                style={{
                  background: "var(--gw-gradient-danger)",
                  color: "#fff",
                  boxShadow: "var(--gw-shadow-red)",
                }}
              >
                🗑 Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
