import { MapContainer, TileLayer, Rectangle } from "react-leaflet";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import { useMap } from "react-leaflet";

// ── Map tile dark filter ──────────────────────────────────────────────────────
const darkTileStyle = `
  .leaflet-tile-pane { filter: brightness(0.65) saturate(0.5) hue-rotate(180deg) invert(1); }
`;

export default function MapPage() {
  const gridSize = 0.05;
  const location = useLocation();
  const [gridData, setGridData] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [selectedGrid, setSelectedGrid] = useState(null);
  const [gridStatuses, setGridStatuses] = useState({});
  const [history, setHistory] = useState([]);
  const selectedGridRef = useRef(null);
  const [search, setSearch] = useState("");
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null); // { type: 'success'|'error', text }

  useEffect(() => {
    selectedGridRef.current = selectedGrid;
  }, [selectedGrid]);

  useEffect(() => {
    const fetchGridStatuses = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/images");
        const statusMap = {};
        res.data.forEach((item) => {
          statusMap[item.gridId] = item.status;
        });
        setGridStatuses(statusMap);

        const currentGrid = selectedGridRef.current;
        if (currentGrid) {
          const current = res.data.find((item) => item.gridId === currentGrid.id);
          if (current) {
            setGridData({ id: current.gridId, status: current.status, imageUrl: current.imageUrl });
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchGridStatuses();
    const intervalId = setInterval(fetchGridStatuses, 5000);
    return () => clearInterval(intervalId);
  }, []);

  // Generate 5×5 grid cells
  const grids = [];
  const startLat = mapCenter[0] - 0.125;
  const startLng = mapCenter[1] - 0.125;
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const lat = startLat + i * gridSize;
      const lng = startLng + j * gridSize;
      grids.push({
        id: `G-${i}-${j}`,
        bounds: [[lat, lng], [lat + gridSize, lng + gridSize]],
        lat: lat + gridSize / 2,
        lng: lng + gridSize / 2,
      });
    }
  }

  const handleGridClick = async (grid) => {
    setSelectedGrid(grid);
    setAiResult(null);
    setGridData(null);
    setSaveMsg(null);
    try {
      const [dataRes, histRes] = await Promise.all([
        axios.get(`http://localhost:5001/api/images/${grid.id}`),
        axios.get(`http://localhost:5001/api/images/history/${grid.id}`),
      ]);
      setHistory(histRes.data);
      setGridData({ id: dataRes.data.gridId, status: dataRes.data.status, imageUrl: dataRes.data.imageUrl });
      if (dataRes.data.confidence != null) {
        setAiResult({
          confidence: dataRes.data.confidence,
          changeType: dataRes.data.changeType,
          bbox: dataRes.data.bbox,
          t1ImageUrl: dataRes.data.t1ImageUrl || null,
        });
      }
    } catch {
      setGridData({ id: grid.id, status: "No Data", imageUrl: null });
    }
  };

  const handleSave = async () => {
    if (!selectedGrid) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      const saveRes = await axios.post("http://localhost:5001/api/images/save", {
        gridId: selectedGrid.id,
        lat: selectedGrid.lat,
        lng: selectedGrid.lng,
      });
      const { status, confidence, changeType, bbox, imageUrl, t1ImageUrl } = saveRes.data;
      if (confidence != null) {
        setAiResult({ confidence, changeType, bbox, t1ImageUrl });
      } else {
        setAiResult(null);
      }
      setGridData({ id: selectedGrid.id, status, imageUrl });
      setSaveMsg({
        type: "success",
        text: confidence != null
          ? `Analysis complete — ${status} (${confidence}% confidence)`
          : `Analysis complete — ${status}`,
      });
    } catch {
      setSaveMsg({ type: "error", text: "Analysis failed. Check backend." });
    } finally {
      setSaving(false);
    }
  };

  const handleSearch = async () => {
    if (!search.trim()) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(search)}`
      );
      const data = await res.json();
      if (data.length > 0) {
        setMapCenter([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
      } else {
        setSaveMsg({ type: "error", text: "Location not found. Try a different name." });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearchKey = (e) => { if (e.key === "Enter") handleSearch(); };

  // Grid color logic
  const getGridColor = (grid) => {
    if (selectedGrid?.id === grid.id) return { color: "#f59e0b", fillColor: "rgba(245,158,11,0.15)", weight: 2.5 };
    const st = gridStatuses[grid.id];
    if (st?.includes("Suspicious")) return { color: "#ef4444", fillColor: "rgba(239,68,68,0.18)", weight: 1.5 };
    if (st) return { color: "#10b981", fillColor: "rgba(16,185,129,0.12)", weight: 1 };
    return { color: "rgba(148,163,184,0.4)", fillColor: "rgba(148,163,184,0.05)", weight: 1 };
  };

  const suspiciousCount = Object.values(gridStatuses).filter((s) => s?.includes("Suspicious")).length;

  const statusColor = (status) => {
    if (!status || status === "No Data") return "#94a3b8";
    if (status.includes("Suspicious")) return "#ef4444";
    return "#10b981";
  };

  function ChangeMapView({ center }) {
    const map = useMap();
    map.setView(center);
    return null;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 65px)", gap: "1rem" }}>
      {/* Inject dark map tile styles */}
      <style>{darkTileStyle}</style>

      {/* ── Search Bar ── */}
      <div style={{ display: "flex", gap: "0.75rem" }}>
        <input
          type="text"
          placeholder="🔍  Search location (e.g. Nagpur, Wardha…)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleSearchKey}
          className="gw-input"
          style={{ flex: 1 }}
        />
        <button
          onClick={handleSearch}
          className="gw-btn gw-btn-primary"
          style={{ whiteSpace: "nowrap", padding: "0 1.5rem" }}
        >
          Search
        </button>
      </div>

      {/* ── Alert Banner ── */}
      {suspiciousCount > 0 && (
        <div
          style={{
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.3)",
            borderRadius: "var(--gw-radius-sm)",
            padding: "0.6rem 1rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            fontSize: "0.875rem",
            color: "#fca5a5",
          }}
        >
          <span className="blink">🚨</span>
          <strong>{suspiciousCount} suspicious zone{suspiciousCount > 1 ? "s" : ""} detected</strong>
          <span style={{ color: "var(--gw-text-muted)", fontSize: "0.8rem", marginLeft: "0.5rem" }}>
            — Red cells on the map indicate flagged grid zones
          </span>
        </div>
      )}

      {/* ── Main Content: Map + Side Panel ── */}
      <div style={{ display: "flex", gap: "1rem", flex: 1, minHeight: 0 }}>

        {/* ── LEFT: Map ── */}
        <div
          style={{
            flex: 1,
            borderRadius: "var(--gw-radius-lg)",
            overflow: "hidden",
            border: "1px solid var(--gw-border)",
            position: "relative",
          }}
        >
          {/* Legend */}
          <div
            style={{
              position: "absolute",
              bottom: 24,
              left: 12,
              zIndex: 1000,
              background: "rgba(6,13,26,0.88)",
              backdropFilter: "blur(8px)",
              border: "1px solid var(--gw-border)",
              borderRadius: "var(--gw-radius-sm)",
              padding: "0.6rem 0.9rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.4rem",
            }}
          >
            {[
              { color: "#ef4444", label: "Suspicious" },
              { color: "#10b981", label: "Safe" },
              { color: "rgba(148,163,184,0.5)", label: "No Data" },
              { color: "#f59e0b", label: "Selected" },
            ].map(({ color, label }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem", color: "var(--gw-text-secondary)" }}>
                <div style={{ width: 12, height: 12, background: color, borderRadius: 2, flexShrink: 0 }} />
                {label}
              </div>
            ))}
          </div>

          <MapContainer
            center={mapCenter}
            zoom={10}
            style={{ height: "100%", width: "100%" }}
          >
            <ChangeMapView center={mapCenter} />
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {grids.map((grid) => {
              const style = getGridColor(grid);
              return (
                <Rectangle
                  key={grid.id}
                  bounds={grid.bounds}
                  pathOptions={style}
                  eventHandlers={{
                    click: () => handleGridClick(grid),
                    mouseover: (e) => e.target.setStyle({ weight: style.weight + 1.5, fillOpacity: 0.25 }),
                    mouseout: (e) => e.target.setStyle({ weight: style.weight, fillOpacity: 0.15 }),
                  }}
                />
              );
            })}
          </MapContainer>
        </div>

        {/* ── RIGHT: Side Panel ── */}
        <div
          className="gw-card"
          style={{
            width: 300,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            padding: "1.25rem",
            overflowY: "auto",
            gap: "1rem",
          }}
        >
          {!selectedGrid ? (
            /* Empty state */
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                color: "var(--gw-text-muted)",
                gap: "0.75rem",
                padding: "2rem 1rem",
              }}
            >
              <div style={{ fontSize: "2.5rem" }}>🗺️</div>
              <p style={{ fontWeight: 600, color: "var(--gw-text-secondary)" }}>No Grid Selected</p>
              <p style={{ fontSize: "0.8rem", lineHeight: 1.6 }}>
                Click any grid cell on the map to view its satellite data and analysis.
              </p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div style={{ borderBottom: "1px solid var(--gw-border)", paddingBottom: "0.85rem" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <h2 style={{ fontSize: "1rem", fontWeight: 700 }}>Grid Details</h2>
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontSize: "0.78rem",
                      background: "rgba(59,130,246,0.12)",
                      color: "#60a5fa",
                      padding: "0.2rem 0.5rem",
                      borderRadius: 4,
                      border: "1px solid rgba(59,130,246,0.2)",
                    }}
                  >
                    {selectedGrid.id}
                  </span>
                </div>
              </div>

              {/* Coordinates */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {[
                  { label: "Latitude", value: selectedGrid.lat.toFixed(5) },
                  { label: "Longitude", value: selectedGrid.lng.toFixed(5) },
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
                    <span style={{ color: "var(--gw-text-muted)" }}>{label}</span>
                    <span style={{ fontFamily: "monospace", color: "var(--gw-accent-cyan)" }}>{value}</span>
                  </div>
                ))}

                <div style={{ fontSize: "0.78rem", color: "var(--gw-text-muted)", marginTop: "0.25rem", lineHeight: 1.7 }}>
                  <div>SW: {selectedGrid.bounds[0][0].toFixed(4)}, {selectedGrid.bounds[0][1].toFixed(4)}</div>
                  <div>NE: {selectedGrid.bounds[1][0].toFixed(4)}, {selectedGrid.bounds[1][1].toFixed(4)}</div>
                </div>

                <a
                  href={`https://www.google.com/maps?q=${selectedGrid.lat},${selectedGrid.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--gw-accent-blue)",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.3rem",
                  }}
                >
                  🌍 Open in Google Maps →
                </a>
              </div>

              {/* Status */}
              {gridData && (
                <div
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid var(--gw-border)",
                    borderRadius: "var(--gw-radius-sm)",
                    padding: "0.75rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span style={{ fontSize: "0.78rem", color: "var(--gw-text-muted)" }}>Status</span>
                  <span
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: statusColor(gridData.status),
                    }}
                  >
                    {gridData.status === "No Data" ? "⬜ No Data" :
                     gridData.status?.includes("Suspicious") ? "⚠️ " + gridData.status : "✅ " + gridData.status}
                  </span>
                </div>
              )}

              {/* Save Message */}
              {saveMsg && (
                <div
                  className={`gw-alert ${saveMsg.type === "success" ? "gw-alert-success" : "gw-alert-error"}`}
                  style={{ fontSize: "0.8rem" }}
                >
                  {saveMsg.type === "success" ? "✅" : "⛔"} {saveMsg.text}
                </div>
              )}

              {/* Analyse Button */}
              <button
                onClick={handleSave}
                disabled={saving}
                className="gw-btn gw-btn-primary"
                style={{
                  width: "100%",
                  justifyContent: "center",
                  padding: "0.75rem",
                  opacity: saving ? 0.7 : 1,
                  cursor: saving ? "not-allowed" : "pointer",
                }}
              >
                {saving ? (
                  <>
                    <div style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                    Analysing…
                  </>
                ) : (
                  <>📡 Run AI Analysis</>
                )}
              </button>

              {/* AI Detection Result */}
              {aiResult && (
                <div
                  style={{
                    background: "rgba(239,68,68,0.07)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: "var(--gw-radius-sm)",
                    padding: "0.85rem",
                  }}
                >
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#fca5a5", marginBottom: "0.6rem" }}>
                    🤖 AI Detection Result
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    {[
                      { label: "Change Type", value: aiResult.changeType },
                      { label: "Confidence", value: `${aiResult.confidence}%` },
                    ].map(({ label, value }) => (
                      <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem" }}>
                        <span style={{ color: "var(--gw-text-muted)" }}>{label}</span>
                        <span style={{ fontWeight: 600, color: "var(--gw-text-secondary)" }}>{value}</span>
                      </div>
                    ))}
                    {/* Confidence Bar */}
                    <div style={{ marginTop: "0.35rem" }}>
                      <div style={{ height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 2, overflow: "hidden" }}>
                        <div style={{
                          height: "100%",
                          width: `${aiResult.confidence}%`,
                          background: aiResult.confidence > 70 ? "#ef4444" : aiResult.confidence > 40 ? "#f59e0b" : "#10b981",
                          borderRadius: 2,
                          transition: "width 0.5s ease",
                        }} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Before / After Comparison */}
              {aiResult?.t1ImageUrl && gridData?.imageUrl && (
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--gw-text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.6rem" }}>
                    Before / After Comparison
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "0.7rem", color: "var(--gw-text-muted)", textAlign: "center", marginBottom: "0.3rem" }}>📅 Before (2020)</div>
                      <img
                        src={aiResult.t1ImageUrl}
                        alt="Before"
                        style={{ width: "100%", borderRadius: 6, border: "1px solid var(--gw-border)", objectFit: "cover" }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "0.7rem", color: "var(--gw-text-muted)", textAlign: "center", marginBottom: "0.3rem" }}>📅 After (2023)</div>
                      <img
                        src={gridData.imageUrl}
                        alt="After"
                        style={{ width: "100%", borderRadius: 6, border: "1px solid rgba(239,68,68,0.4)", objectFit: "cover" }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Single image with bbox overlay */}
              {gridData?.imageUrl && !aiResult?.t1ImageUrl && (
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--gw-text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.6rem" }}>
                    Satellite Image
                  </div>
                  <div style={{ position: "relative", aspectRatio: "1" }}>
                    <img
                      src={gridData.imageUrl}
                      alt="grid"
                      id="grid-image"
                      style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 6, border: "1px solid var(--gw-border)" }}
                    />
                    {aiResult?.bbox && (() => {
                      const scale = 100 / 256;
                      return (
                        <div
                          id="ai-bbox-overlay"
                          style={{
                            position: "absolute",
                            left: `${aiResult.bbox.x_min * scale}%`,
                            top: `${aiResult.bbox.y_min * scale}%`,
                            width: `${(aiResult.bbox.x_max - aiResult.bbox.x_min) * scale}%`,
                            height: `${(aiResult.bbox.y_max - aiResult.bbox.y_min) * scale}%`,
                            border: "2px solid #ef4444",
                            backgroundColor: "rgba(239,68,68,0.15)",
                            pointerEvents: "none",
                            borderRadius: 2,
                          }}
                        />
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* History comparison */}
              {history.length > 1 && (
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--gw-text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.6rem" }}>
                    Historical Comparison
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <img src={history[0].imageUrl} alt="oldest" style={{ width: "50%", borderRadius: 6, border: "1px solid var(--gw-border)" }} />
                    <img src={history[history.length - 1].imageUrl} alt="latest" style={{ width: "50%", borderRadius: 6, border: "1px solid var(--gw-border)" }} />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}