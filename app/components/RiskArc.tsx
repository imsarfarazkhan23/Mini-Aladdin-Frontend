"use client";

interface RiskArcProps {
  varPercentage: number; // e.g. 2.6 means 2.6% of portfolio at risk
}

/**
 * The signature visual: a thin precision arc (not a cartoon speedometer)
 * that sweeps from 0% to a practical max of 10% portfolio VaR.
 * This is the "one number, one glance" hero element of the dashboard.
 */
export function RiskArc({ varPercentage }: RiskArcProps) {
  const maxScale = 10; // 10% VaR is treated as the top of the visible scale
  const clamped = Math.min(varPercentage, maxScale);
  const fraction = clamped / maxScale;

  const startAngle = -130;
  const endAngle = 130;
  const sweep = endAngle - startAngle;
  const angle = startAngle + sweep * fraction;

  const radius = 90;
  const cx = 110;
  const cy = 110;

  const polarToCartesian = (r: number, deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const describeArc = (r: number, a0: number, a1: number) => {
    const start = polarToCartesian(r, a0);
    const end = polarToCartesian(r, a1);
    const largeArc = a1 - a0 <= 180 ? 0 : 1;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  };

  let zone: "safe" | "watch" | "high" = "safe";
  if (varPercentage >= 5) zone = "high";
  else if (varPercentage >= 2.5) zone = "watch";

  const zoneColor =
    zone === "safe" ? "var(--risk-safe)" : zone === "watch" ? "var(--risk-watch)" : "var(--risk-high)";

  const needleTip = polarToCartesian(radius - 14, angle);

  return (
    <svg viewBox="0 0 220 150" width="220" height="150" role="img" aria-label={`Risk level: ${varPercentage.toFixed(2)} percent`}>
      {/* track */}
      <path
        d={describeArc(radius, startAngle, endAngle)}
        fill="none"
        stroke="var(--border-hairline)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* filled progress */}
      <path
        d={describeArc(radius, startAngle, angle)}
        fill="none"
        stroke={zoneColor}
        strokeWidth="3"
        strokeLinecap="round"
        style={{ transition: "d 0.6s ease" }}
      />
      {/* needle */}
      <line
        x1={cx}
        y1={cy}
        x2={needleTip.x}
        y2={needleTip.y}
        stroke={zoneColor}
        strokeWidth="2"
        strokeLinecap="round"
        style={{ transition: "all 0.6s ease" }}
      />
      <circle cx={cx} cy={cy} r="4" fill={zoneColor} />
    </svg>
  );
}
