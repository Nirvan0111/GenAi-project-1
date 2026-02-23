"use client";

import { useMemo, useState } from "react";

const DEFAULT_API_BASE = "http://localhost:4000";

export default function RecommendationsClient() {
  const apiBase = useMemo(() => {
    return process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE;
  }, []);

  const [location, setLocation] = useState("Bangalore");
  const [cuisineType, setCuisineType] = useState("Italian");
  const [minRating, setMinRating] = useState(4.0);
  const [minCost, setMinCost] = useState(300);
  const [maxCost, setMaxCost] = useState(1000);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recommendations, setRecommendations] = useState([]);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setRecommendations([]);

    try {
      const res = await fetch(`${apiBase}/api/recommend`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          location,
          cuisineType,
          minRating,
          priceRange: { min: minCost, max: maxCost },
          limit,
          reasoningEnabled: true,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || `Request failed (${res.status})`);
      }

      setRecommendations(Array.isArray(json?.recommendations) ? json.recommendations : []);
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section style={{ marginTop: 24 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: 12,
          background: "#fff",
          border: "1px solid #eaeaea",
          borderRadius: 16,
          padding: 16,
          boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>Get AI recommendations</div>
            <div style={{ color: "#666", fontSize: 13, marginTop: 2 }}>
              Filters + Groq reasoning. API: <code>{apiBase}</code>
            </div>
          </div>
          <a
            href={`${apiBase}/health`}
            target="_blank"
            rel="noreferrer"
            style={{ alignSelf: "center", color: "#0073ff", fontSize: 13, textDecoration: "none" }}
          >
            Check backend health →
          </a>
        </div>

        <form
          onSubmit={onSubmit}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
            gap: 10,
          }}
        >
          <Field label="Location">
            <input value={location} onChange={(e) => setLocation(e.target.value)} style={inputStyle} />
          </Field>
          <Field label="Cuisine">
            <input
              value={cuisineType}
              onChange={(e) => setCuisineType(e.target.value)}
              style={inputStyle}
            />
          </Field>
          <Field label="Min rating">
            <input
              type="number"
              step="0.1"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              style={inputStyle}
            />
          </Field>
          <Field label="Min cost">
            <input
              type="number"
              value={minCost}
              onChange={(e) => setMinCost(Number(e.target.value))}
              style={inputStyle}
            />
          </Field>
          <Field label="Max cost">
            <input
              type="number"
              value={maxCost}
              onChange={(e) => setMaxCost(Number(e.target.value))}
              style={inputStyle}
            />
          </Field>
          <Field label="Limit">
            <input
              type="number"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              style={inputStyle}
            />
          </Field>

          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10, alignItems: "center" }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                border: "none",
                background: "#000",
                color: "#fff",
                padding: "10px 14px",
                borderRadius: 999,
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              {loading ? "Finding..." : "Find restaurants"}
            </button>
            {error ? <span style={{ color: "#b00020", fontSize: 13 }}>{error}</span> : null}
            {!error && recommendations.length > 0 ? (
              <span style={{ color: "#666", fontSize: 13 }}>
                {recommendations.length} recommendation(s)
              </span>
            ) : null}
          </div>
        </form>
      </div>

      <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
        {recommendations.map((r) => (
          <article
            key={r.name}
            style={{
              background: "#fff",
              border: "1px solid #eee",
              borderRadius: 14,
              padding: 14,
              boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16 }}>{r.name}</div>
                <div style={{ color: "#666", fontSize: 13, marginTop: 2 }}>
                  {r.location || "—"} · {r.cuisines || "—"} · Rating: {r.rating ?? "—"}
                </div>
                <div style={{ color: "#666", fontSize: 13, marginTop: 2 }}>
                  Cost for two:{" "}
                  {r.cost?.min != null ? `${r.cost.min}${r.cost.max && r.cost.max !== r.cost.min ? `-${r.cost.max}` : ""}` : "—"}
                </div>
              </div>
              {r.url ? (
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ alignSelf: "flex-start", color: "#0073ff", fontSize: 13, textDecoration: "none" }}
                >
                  Open →
                </a>
              ) : null}
            </div>
            {r.reasoning ? (
              <div style={{ marginTop: 10, fontSize: 13, lineHeight: 1.4, color: "#222" }}>
                {r.reasoning}
              </div>
            ) : (
              <div style={{ marginTop: 10, fontSize: 13, color: "#666" }}>
                No reasoning returned.
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 12, color: "#555", fontWeight: 600 }}>{label}</span>
      {children}
    </label>
  );
}

const inputStyle = {
  height: 36,
  borderRadius: 10,
  border: "1px solid #e5e5e5",
  padding: "0 10px",
  fontSize: 13,
  outline: "none",
  background: "#fff",
};

