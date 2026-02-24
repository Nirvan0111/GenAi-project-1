"use client";

import { useEffect, useMemo, useState } from "react";

const DEFAULT_API_BASE = "http://localhost:4000";

/* ─── Cuisine → gradient palette ──────────────────────────── */
const CUISINE_GRADIENTS = {
  "North Indian": ["#ff9a56", "#ff6b35"],
  "South Indian": ["#f7c59f", "#e8844a"],
  Chinese: ["#ff4d4d", "#c0392b"],
  Italian: ["#6fc3df", "#2980b9"],
  Continental: ["#a8e6cf", "#27ae60"],
  "Fast Food": ["#ffd93d", "#f6a623"],
  Biryani: ["#d4a843", "#a0522d"],
  Pizza: ["#ff7675", "#d63031"],
  Mughlai: ["#c39bd3", "#8e44ad"],
  Cafe: ["#a29bfe", "#6c5ce7"],
  Desserts: ["#fd79a8", "#e84393"],
  Seafood: ["#00cec9", "#0984e3"],
  Thai: ["#55efc4", "#00b894"],
  Mexican: ["#fab1a0", "#e17055"],
  Japanese: ["#fdcb6e", "#e17055"],
  Korean: ["#e17055", "#d63031"],
  Lebanese: ["#81ecec", "#00cec9"],
  "Street Food": ["#ff7f50", "#e84393"],
  "Ice Cream": ["#a29bfe", "#74b9ff"],
  Beverages: ["#74b9ff", "#0984e3"],
};

function getCuisineGradient(cuisines) {
  if (!cuisines) return ["#dfe6e9", "#b2bec3"];
  const tags = String(cuisines).split(",").map((s) => s.trim());
  for (const tag of tags) {
    if (CUISINE_GRADIENTS[tag]) return CUISINE_GRADIENTS[tag];
  }
  // Deterministic fallback based on first char code
  const code = (tags[0] || "Z").charCodeAt(0);
  const fallbacks = [
    ["#a29bfe", "#6c5ce7"],
    ["#fd79a8", "#e84393"],
    ["#55efc4", "#00b894"],
    ["#ffeaa7", "#fdcb6e"],
    ["#fab1a0", "#e17055"],
  ];
  return fallbacks[code % fallbacks.length];
}

/* ─── Star Rating ─────────────────────────────────────────── */
function StarRating({ value }) {
  const rating = Number(value) || 0;
  const full = Math.floor(rating);
  const half = rating - full >= 0.4;
  return (
    <span style={{ display: "inline-flex", gap: 1, alignItems: "center" }}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= full;
        const isHalf = !filled && i === full + 1 && half;
        return (
          <svg key={i} width="12" height="12" viewBox="0 0 24 24"
            fill={filled ? "#f5a623" : isHalf ? "url(#h)" : "none"}
            stroke="#f5a623" strokeWidth="2">
            {isHalf && (
              <defs>
                <linearGradient id="h">
                  <stop offset="50%" stopColor="#f5a623" />
                  <stop offset="50%" stopColor="transparent" />
                </linearGradient>
              </defs>
            )}
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        );
      })}
      <span style={{ fontSize: 11, color: "#fff", marginLeft: 3, fontWeight: 700 }}>
        {rating.toFixed(1)}
      </span>
    </span>
  );
}

/* ─── Cuisine Pills ───────────────────────────────────────── */
function CuisinePills({ cuisines }) {
  if (!cuisines) return null;
  const tags = String(cuisines).split(",").map((s) => s.trim()).filter(Boolean);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
      {tags.map((tag) => (
        <span key={tag} style={{
          background: "linear-gradient(135deg,#f0f4ff,#e8eeff)",
          color: "#3b5bdb",
          border: "1px solid #c5d0ff",
          borderRadius: 999,
          padding: "2px 9px",
          fontSize: 11,
          fontWeight: 600,
        }}>
          {tag}
        </span>
      ))}
    </div>
  );
}

/* ─── Skeleton Card ───────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div style={{
      background: "#fff", borderRadius: 18, overflow: "hidden",
      boxShadow: "0 2px 10px rgba(0,0,0,0.06)", border: "1px solid #eee",
    }}>
      <div style={{
        height: 160, background: "linear-gradient(90deg,#f0f0f0 25%,#fafafa 50%,#f0f0f0 75%)",
        backgroundSize: "600px 100%", animation: "shimmer 1.4s infinite linear"
      }} />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ height: 16, width: "60%", borderRadius: 6, background: "linear-gradient(90deg,#f0f0f0 25%,#fafafa 50%,#f0f0f0 75%)", backgroundSize: "600px 100%", animation: "shimmer 1.4s infinite linear" }} />
        <div style={{ height: 12, width: "80%", borderRadius: 6, background: "linear-gradient(90deg,#f0f0f0 25%,#fafafa 50%,#f0f0f0 75%)", backgroundSize: "600px 100%", animation: "shimmer 1.4s infinite linear" }} />
        <div style={{ height: 12, width: "45%", borderRadius: 6, background: "linear-gradient(90deg,#f0f0f0 25%,#fafafa 50%,#f0f0f0 75%)", backgroundSize: "600px 100%", animation: "shimmer 1.4s infinite linear" }} />
      </div>
    </div>
  );
}

/* ─── Restaurant Card ─────────────────────────────────────── */
function RestaurantCard({ r }) {
  const [hovered, setHovered] = useState(false);
  const [colors] = useState(() => getCuisineGradient(r.cuisines));

  const costStr = r.cost?.min != null
    ? `₹${r.cost.min}${r.cost.max && r.cost.max !== r.cost.min ? `–${r.cost.max}` : ""} for two`
    : null;

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#fff",
        border: hovered ? "1px solid #c5d0ff" : "1px solid #eee",
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: hovered ? "0 12px 32px rgba(59,91,219,0.14)" : "0 2px 10px rgba(0,0,0,0.06)",
        transition: "all 0.22s ease",
        transform: hovered ? "translateY(-4px) scale(1.01)" : "translateY(0) scale(1)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Image / gradient banner */}
      <div style={{
        height: 160,
        background: `linear-gradient(135deg, ${colors[0]} 0%, ${colors[1]} 100%)`,
        position: "relative",
        display: "flex",
        alignItems: "flex-end",
        padding: "10px 12px",
      }}>
        {/* Cuisine emoji overlay */}
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%,-60%)",
          fontSize: 52, opacity: 0.28, userSelect: "none",
        }}>
          🍽
        </div>
        {/* Rating badge */}
        {r.rating != null && (
          <div style={{
            background: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(4px)",
            borderRadius: 8,
            padding: "4px 8px",
            display: "inline-flex",
            alignItems: "center",
          }}>
            <StarRating value={r.rating} />
          </div>
        )}
        {/* Open link top-right */}
        {r.url && (
          <a href={r.url} target="_blank" rel="noreferrer" style={{
            position: "absolute", top: 10, right: 12,
            background: "rgba(255,255,255,0.92)",
            color: "#3b5bdb",
            fontSize: 11,
            fontWeight: 700,
            borderRadius: 999,
            padding: "4px 10px",
            textDecoration: "none",
            boxShadow: "0 1px 4px rgba(0,0,0,0.12)",
          }}>
            Open →
          </a>
        )}
      </div>

      {/* Card body */}
      <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        <div style={{ fontWeight: 800, fontSize: 15, color: "#111", lineHeight: 1.3 }}>
          {r.name}
        </div>

        <div style={{ color: "#777", fontSize: 12, display: "flex", gap: 6, flexWrap: "wrap" }}>
          {r.location && <span>📍 {r.location}</span>}
          {costStr && <><span style={{ opacity: 0.4 }}>·</span><span>{costStr}</span></>}
        </div>

        <CuisinePills cuisines={r.cuisines} />

        {r.reasoning ? (
          <div style={{
            marginTop: 10,
            padding: "9px 11px",
            background: "linear-gradient(135deg,#f8faff,#f0f4ff)",
            borderRadius: 10,
            borderLeft: "3px solid #3b5bdb",
            fontSize: 12,
            lineHeight: 1.55,
            color: "#2d3748",
          }}>
            {r.reasoning}
          </div>
        ) : (
          <p style={{ marginTop: 8, fontSize: 12, color: "#bbb", fontStyle: "italic" }}>
            No AI reasoning available.
          </p>
        )}
      </div>
    </article>
  );
}

/* ─── Field wrapper ───────────────────────────────────────── */
function Field({ label, children }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <span style={{ fontSize: 11, color: "#888", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

const inputStyle = {
  height: 38,
  borderRadius: 10,
  border: "1px solid #e0e0e0",
  padding: "0 12px",
  fontSize: 13,
  outline: "none",
  background: "#fafafa",
  color: "#111",
  width: "100%",
  boxSizing: "border-box",
};

/* ─── Main Component ──────────────────────────────────────── */
export default function RecommendationsClient() {
  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE, []);

  const [cuisineOptions, setCuisineOptions] = useState([]);
  const [location, setLocation] = useState("Bangalore");
  const [cuisineType, setCuisineType] = useState("");
  const [minRating, setMinRating] = useState(4.0);
  const [minCost, setMinCost] = useState(300);
  const [maxCost, setMaxCost] = useState(1000);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  /* Fetch cuisine list on mount */
  useEffect(() => {
    fetch(`${apiBase}/api/cuisines`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.cuisines)) setCuisineOptions(d.cuisines);
      })
      .catch(() => {/* silently ignore — dropdown stays empty */ });
  }, [apiBase]);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setRecommendations([]);
    setHasSearched(true);

    try {
      const res = await fetch(`${apiBase}/api/recommend`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          location,
          cuisineType: cuisineType || undefined,
          minRating,
          priceRange: { min: minCost, max: maxCost },
          limit,
          reasoningEnabled: true,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || `Request failed (${res.status})`);
      setRecommendations(Array.isArray(json?.recommendations) ? json.recommendations : []);
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section style={{ marginTop: 24 }}>
      <style>{`
        @keyframes shimmer { 0% { background-position: -600px 0; } 100% { background-position: 600px 0; } }
        @keyframes spin    { to { transform: rotate(360deg); } }

        .results-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          margin-top: 14px;
        }
        @media (max-width: 900px) {
          .results-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 580px) {
          .results-grid { grid-template-columns: 1fr; }
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 12px;
        }
        @media (max-width: 900px) {
          .form-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @media (max-width: 580px) {
          .form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }

        select.cuisine-select {
          height: 38px;
          border-radius: 10px;
          border: 1px solid #e0e0e0;
          padding: 0 10px;
          font-size: 13px;
          outline: none;
          background: #fafafa;
          color: #111;
          width: 100%;
          box-sizing: border-box;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 10px center;
          cursor: pointer;
        }
        select.cuisine-select:focus { border-color: #3b5bdb; background-color: #fff; }
        input:focus { border-color: #3b5bdb !important; background: #fff !important; }
      `}</style>

      {/* ── Search Form ── */}
      <div style={{
        background: "#fff",
        border: "1px solid #eaeaea",
        borderRadius: 20,
        padding: "20px 22px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 17, color: "#111" }}>Find Restaurants</div>
            <div style={{ color: "#888", fontSize: 12, marginTop: 2 }}>
              Fill in your preferences and get AI-powered picks
            </div>
          </div>
          <a href={`${apiBase}/health`} target="_blank" rel="noreferrer"
            style={{ color: "#3b5bdb", fontSize: 12, fontWeight: 600, textDecoration: "none" }}>
            API Health →
          </a>
        </div>

        <form onSubmit={onSubmit} className="form-grid">
          <Field label="Location">
            <input value={location} onChange={(e) => setLocation(e.target.value)} style={inputStyle} />
          </Field>

          <Field label="Cuisine">
            <select
              className="cuisine-select"
              value={cuisineType}
              onChange={(e) => setCuisineType(e.target.value)}
            >
              <option value="">All Cuisines</option>
              {cuisineOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="Min Rating">
            <input type="number" step="0.1" min="0" max="5" value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))} style={inputStyle} />
          </Field>
          <Field label="Min Cost (₹)">
            <input type="number" value={minCost} onChange={(e) => setMinCost(Number(e.target.value))} style={inputStyle} />
          </Field>
          <Field label="Max Cost (₹)">
            <input type="number" value={maxCost} onChange={(e) => setMaxCost(Number(e.target.value))} style={inputStyle} />
          </Field>
          <Field label="Results">
            <input type="number" min="1" max="50" value={limit}
              onChange={(e) => setLimit(Number(e.target.value))} style={inputStyle} />
          </Field>

          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 12, alignItems: "center" }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                border: "none",
                background: loading ? "#c0c0c0" : "linear-gradient(135deg, #3b5bdb 0%, #5c7cfa 100%)",
                color: "#fff",
                padding: "10px 22px",
                borderRadius: 999,
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: 700,
                fontSize: 13,
                boxShadow: loading ? "none" : "0 3px 10px rgba(59,91,219,0.3)",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {loading && (
                <span style={{
                  width: 13, height: 13, borderRadius: "50%",
                  border: "2px solid rgba(255,255,255,0.35)",
                  borderTopColor: "#fff",
                  display: "inline-block",
                  animation: "spin 0.7s linear infinite",
                }} />
              )}
              {loading ? "Searching…" : "Find Restaurants"}
            </button>

            {error && (
              <span style={{
                color: "#c0392b", fontSize: 13,
                background: "#fff5f5", border: "1px solid #fca5a5",
                borderRadius: 8, padding: "5px 10px",
              }}>
                ⚠ {error}
              </span>
            )}
          </div>
        </form>
      </div>

      {/* ── Result Count Banner ── */}
      {!loading && hasSearched && !error && (
        <div style={{
          marginTop: 16,
          padding: "10px 16px",
          background: recommendations.length > 0
            ? "linear-gradient(135deg,#eef2ff,#e8eeff)"
            : "linear-gradient(135deg,#fff7ed,#ffedd5)",
          border: recommendations.length > 0 ? "1px solid #c5d0ff" : "1px solid #fed7aa",
          borderRadius: 12,
          fontSize: 13,
          fontWeight: 600,
          color: recommendations.length > 0 ? "#3b5bdb" : "#c2410c",
        }}>
          {recommendations.length > 0
            ? `✨ Found ${recommendations.length} restaurant${recommendations.length !== 1 ? "s" : ""} matching your preferences`
            : "😕 No results found — try adjusting your filters"}
        </div>
      )}

      {/* ── Skeleton Grid ── */}
      {loading && (
        <div className="results-grid">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* ── Results Grid ── */}
      {!loading && recommendations.length > 0 && (
        <div className="results-grid">
          {recommendations.map((r, idx) => (
            <RestaurantCard key={`${r.name}-${r.location}-${idx}`} r={r} />
          ))}
        </div>
      )}
    </section>
  );
}
