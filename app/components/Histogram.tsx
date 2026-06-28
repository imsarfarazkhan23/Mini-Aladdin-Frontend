"use client";

interface HistogramProps {
  outcomes: number[];
  breakeven: number;
}

export function Histogram({ outcomes, breakeven }: HistogramProps) {
  if (outcomes.length === 0) return null;

  const min = Math.min(...outcomes);
  const max = Math.max(...outcomes);
  const numBins = 36;
  const binWidth = (max - min) / numBins || 1;
  const bins = new Array(numBins).fill(0);

  outcomes.forEach((v) => {
    let idx = Math.floor((v - min) / binWidth);
    if (idx >= numBins) idx = numBins - 1;
    if (idx < 0) idx = 0;
    bins[idx]++;
  });

  const maxCount = Math.max(...bins);
  const chartW = 640;
  const chartH = 160;
  const padB = 4;
  const barW = chartW / numBins;
  const breakevenX = ((breakeven - min) / (max - min)) * chartW;

  return (
    <svg viewBox={`0 0 ${chartW} ${chartH}`} width="100%" height={chartH} role="img" aria-label="Distribution of simulated portfolio outcomes">
      {bins.map((count, i) => {
        const barH = (count / maxCount) * (chartH - padB);
        const x = i * barW;
        const y = chartH - padB - barH;
        const binMid = min + (i + 0.5) * binWidth;
        const isLoss = binMid < breakeven;
        return (
          <rect
            key={i}
            x={x + 0.5}
            y={y}
            width={Math.max(barW - 1, 1)}
            height={barH}
            fill={isLoss ? "var(--risk-high)" : "var(--risk-safe)"}
            opacity={isLoss ? 0.55 : 0.45}
            rx="1"
          />
        );
      })}
      <line
        x1={breakevenX}
        y1={0}
        x2={breakevenX}
        y2={chartH - padB}
        stroke="var(--text-tertiary)"
        strokeWidth="1"
        strokeDasharray="3,3"
      />
    </svg>
  );
}
