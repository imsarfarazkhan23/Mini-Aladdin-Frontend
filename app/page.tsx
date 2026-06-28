"use client";

import { useState } from "react";
import { PortfolioBuilder } from "./components/PortfolioBuilder";
import { RiskArc } from "./components/RiskArc";
import { Histogram } from "./components/Histogram";
import { calculateVar, ApiError, type PositionInput, type VaRResponse } from "@/lib/api";

type ConfidenceLevel = 0.9 | 0.95 | 0.99;
type Horizon = 1 | 7 | 30;

export default function DashboardPage() {
  const [positions, setPositions] = useState<PositionInput[]>([
    { symbol: "BTC", coingeckoId: "bitcoin", quantity: 0.1 },
    { symbol: "ETH", coingeckoId: "ethereum", quantity: 2 },
  ]);
  const [confidenceLevel, setConfidenceLevel] = useState<ConfidenceLevel>(0.95);
  const [horizon, setHorizon] = useState<Horizon>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VaRResponse | null>(null);

  const handleCalculate = async () => {
    if (positions.length === 0) {
      setError("Pehle kam se kam ek position add karo.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await calculateVar(positions, { confidenceLevel, timeHorizonDays: horizon });
      setResult(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Kuch galat ho gaya. Dobara try karo.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const zoneLabel = !result
    ? null
    : result.varPercentage >= 5
    ? { text: "High risk — action lo", color: "var(--risk-high)", bg: "var(--risk-high-bg)" }
    : result.varPercentage >= 2.5
    ? { text: "Risk badh raha hai", color: "var(--risk-watch)", bg: "var(--risk-watch-bg)" }
    : { text: "Risk normal hai", color: "var(--risk-safe)", bg: "var(--risk-safe-bg)" };

  const topRiskAsset = result
    ? Object.entries(result.perAssetContribution).sort((a, b) => b[1] - a[1])[0]
    : null;

  return (
    <main style={{ maxWidth: "720px", margin: "0 auto", padding: "40px 20px 80px" }}>
      <header style={{ marginBottom: "32px" }}>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "11px",
            letterSpacing: "0.12em",
            color: "var(--accent-amber)",
            textTransform: "uppercase",
            marginBottom: "8px",
          }}
        >
          Mini-Aladdin · Risk Engine
        </div>
        <h1 style={{ fontSize: "26px", fontWeight: 600, margin: "0 0 6px" }}>Portfolio Risk Dashboard</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: 0, lineHeight: 1.5 }}>
          Live Monte Carlo VaR — real CoinGecko price data, correlation-aware multi-asset simulation.
        </p>
      </header>

      <section style={panelStyle}>
        <h2 style={panelTitleStyle}>Step 1 — Apna Portfolio Banao</h2>
        <PortfolioBuilder positions={positions} onChange={setPositions} />
      </section>

      <section style={panelStyle}>
        <h2 style={panelTitleStyle}>Step 2 — Settings</h2>

        <div style={{ marginBottom: "16px" }}>
          <label style={labelStyle}>Confidence Level</label>
          <div style={pillGroupStyle}>
            {([0.9, 0.95, 0.99] as ConfidenceLevel[]).map((cl) => (
              <button
                key={cl}
                onClick={() => setConfidenceLevel(cl)}
                style={pillStyle(confidenceLevel === cl)}
              >
                {Math.round(cl * 100)}%
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Time Horizon</label>
          <div style={pillGroupStyle}>
            {([1, 7, 30] as Horizon[]).map((h) => (
              <button key={h} onClick={() => setHorizon(h)} style={pillStyle(horizon === h)}>
                {h === 1 ? "1 Day" : h === 7 ? "1 Week" : "1 Month"}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleCalculate}
          disabled={loading}
          style={{ ...calcButtonStyle, opacity: loading ? 0.6 : 1, marginTop: "20px" }}
        >
          {loading ? "Live data fetch ho raha hai..." : "Calculate Risk"}
        </button>

        {error && (
          <p style={{ color: "var(--risk-high)", fontSize: "13px", marginTop: "12px" }}>{error}</p>
        )}
      </section>

      {result && zoneLabel && (
        <section style={panelStyle}>
          <h2 style={panelTitleStyle}>Result</h2>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "8px 0 20px" }}>
            <RiskArc varPercentage={result.varPercentage} />
            <div style={{ textAlign: "center", marginTop: "-8px" }}>
              <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "4px" }}>
                Maximum Expected Loss ({Math.round(result.confidenceLevel * 100)}% confidence,{" "}
                {result.timeHorizonDays === 1 ? "1 din" : result.timeHorizonDays === 7 ? "1 hafte" : "1 mahine"})
              </div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "34px",
                  fontWeight: 600,
                  color: "var(--risk-high)",
                }}
              >
                ${result.varAmountUsd.toLocaleString("en-US", { maximumFractionDigits: 0 })}
              </div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  background: zoneLabel.bg,
                  padding: "4px 12px",
                  borderRadius: "var(--radius-sm)",
                  marginTop: "10px",
                }}
              >
                <span
                  style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    background: zoneLabel.color,
                    display: "inline-block",
                  }}
                />
                <span style={{ fontSize: "12px", color: zoneLabel.color }}>{zoneLabel.text}</span>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "20px" }}>
            <div style={statBoxStyle}>
              <div style={statLabelStyle}>Portfolio Value</div>
              <div style={statValueStyle}>
                ${result.portfolioValueUsd.toLocaleString("en-US", { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div style={statBoxStyle}>
              <div style={statLabelStyle}>Sabse Risky Asset</div>
              <div style={statValueStyle}>
                {topRiskAsset ? `${topRiskAsset[0]} — ${(topRiskAsset[1] * 100).toFixed(0)}%` : "—"}
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "10px" }}>
              10,000 Simulations Ka Distribution
            </div>
            <Histogram outcomes={result.histogramData} breakeven={result.portfolioValueUsd} />
          </div>

          <p style={{ fontSize: "12px", color: "var(--text-tertiary)", marginTop: "16px", lineHeight: 1.6 }}>
            Live CoinGecko historical price data se calculate kiya gaya — koi assumption nahi.
          </p>
        </section>
      )}
    </main>
  );
}

const panelStyle: React.CSSProperties = {
  background: "var(--bg-panel)",
  border: "1px solid var(--border-hairline)",
  borderRadius: "var(--radius-lg)",
  padding: "24px",
  marginBottom: "20px",
};

const panelTitleStyle: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  marginTop: 0,
  marginBottom: "18px",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "13px",
  color: "var(--text-secondary)",
  marginBottom: "8px",
};

const pillGroupStyle: React.CSSProperties = { display: "flex", gap: "8px" };

const pillStyle = (active: boolean): React.CSSProperties => ({
  flex: 1,
  textAlign: "center",
  padding: "10px 0",
  borderRadius: "var(--radius-sm)",
  border: `1px solid ${active ? "var(--accent-amber)" : "var(--border-hairline)"}`,
  background: active ? "var(--accent-amber-dim)" : "var(--bg-panel-raised)",
  color: active ? "var(--accent-amber)" : "var(--text-secondary)",
  fontFamily: "var(--font-mono)",
  fontSize: "14px",
  cursor: "pointer",
});

const calcButtonStyle: React.CSSProperties = {
  width: "100%",
  background: "var(--accent-amber)",
  color: "#1A1408",
  fontWeight: 600,
  fontSize: "15px",
  padding: "14px 0",
  border: "none",
  borderRadius: "var(--radius-sm)",
  cursor: "pointer",
};

const statBoxStyle: React.CSSProperties = {
  background: "var(--bg-panel-raised)",
  border: "1px solid var(--border-hairline)",
  borderRadius: "var(--radius-md)",
  padding: "14px 16px",
};

const statLabelStyle: React.CSSProperties = {
  fontSize: "11px",
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  marginBottom: "6px",
};

const statValueStyle: React.CSSProperties = {
  fontFamily: "var(--font-mono)",
  fontSize: "16px",
  fontWeight: 600,
};
