"use client";

import { useState } from "react";
import type { PositionInput } from "@/lib/api";

const AVAILABLE_ASSETS: { symbol: string; coingeckoId: string; label: string }[] = [
  { symbol: "BTC", coingeckoId: "bitcoin", label: "Bitcoin" },
  { symbol: "ETH", coingeckoId: "ethereum", label: "Ethereum" },
  { symbol: "SOL", coingeckoId: "solana", label: "Solana" },
];

interface PortfolioBuilderProps {
  positions: PositionInput[];
  onChange: (positions: PositionInput[]) => void;
}

export function PortfolioBuilder({ positions, onChange }: PortfolioBuilderProps) {
  const [selectedAsset, setSelectedAsset] = useState(AVAILABLE_ASSETS[0].symbol);
  const [quantity, setQuantity] = useState("");

  const addPosition = () => {
    const qty = parseFloat(quantity);
    if (!qty || qty <= 0) return;

    const asset = AVAILABLE_ASSETS.find((a) => a.symbol === selectedAsset)!;
    const existing = positions.find((p) => p.symbol === asset.symbol);

    if (existing) {
      onChange(
        positions.map((p) =>
          p.symbol === asset.symbol ? { ...p, quantity: p.quantity + qty } : p
        )
      );
    } else {
      onChange([
        ...positions,
        { symbol: asset.symbol, coingeckoId: asset.coingeckoId, quantity: qty },
      ]);
    }
    setQuantity("");
  };

  const removePosition = (symbol: string) => {
    onChange(positions.filter((p) => p.symbol !== symbol));
  };

  return (
    <div>
      <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
        <select
          value={selectedAsset}
          onChange={(e) => setSelectedAsset(e.target.value)}
          style={selectStyle}
          aria-label="Select asset"
        >
          {AVAILABLE_ASSETS.map((a) => (
            <option key={a.symbol} value={a.symbol}>
              {a.label} ({a.symbol})
            </option>
          ))}
        </select>
        <input
          type="number"
          step="any"
          min="0"
          placeholder="Quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addPosition()}
          style={inputStyle}
          aria-label="Quantity"
        />
        <button onClick={addPosition} style={addButtonStyle}>
          Add
        </button>
      </div>

      {positions.length === 0 ? (
        <p style={{ color: "var(--text-tertiary)", fontSize: "13px" }}>
          Koi position add nahi hui — upar se BTC, ETH, ya SOL add karo.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {positions.map((p) => (
            <div key={p.symbol} style={positionRowStyle}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "14px" }}>
                {p.quantity} {p.symbol}
              </span>
              <button
                onClick={() => removePosition(p.symbol)}
                style={removeButtonStyle}
                aria-label={`Remove ${p.symbol} position`}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const selectStyle: React.CSSProperties = {
  background: "var(--bg-panel-raised)",
  border: "1px solid var(--border-hairline)",
  borderRadius: "var(--radius-sm)",
  color: "var(--text-primary)",
  padding: "10px 12px",
  fontSize: "14px",
  fontFamily: "var(--font-display)",
  flex: "1.2",
};

const inputStyle: React.CSSProperties = {
  background: "var(--bg-panel-raised)",
  border: "1px solid var(--border-hairline)",
  borderRadius: "var(--radius-sm)",
  color: "var(--text-primary)",
  padding: "10px 12px",
  fontSize: "14px",
  fontFamily: "var(--font-mono)",
  flex: "1",
  minWidth: 0,
};

const addButtonStyle: React.CSSProperties = {
  background: "var(--accent-amber)",
  color: "#1A1408",
  border: "none",
  borderRadius: "var(--radius-sm)",
  padding: "10px 18px",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
};

const positionRowStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  background: "var(--bg-panel-raised)",
  border: "1px solid var(--border-hairline)",
  borderRadius: "var(--radius-sm)",
  padding: "10px 14px",
};

const removeButtonStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "var(--text-tertiary)",
  fontSize: "12px",
  cursor: "pointer",
  textDecoration: "underline",
};
