"use client";

import React from "react";
import {
  BlueprintDefs,
  BlueprintFrame,
  DimensionBadge,
  findVariable,
  getVarNumber,
  type DiagramProps,
} from "./diagramUtils";

export function RollingBearingDiagram(props: DiagramProps) {
  const { standard, values, warnings } = props;
  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  // Adapt cleanly for ISO 20816-1 Rotating Machinery Vibration mode
  const isVibrationMode = Boolean(
    findVariable(standard, "v_rms") || findVariable(standard, "A_pk")
  );

  if (isVibrationMode) {
    const cx = 410;
    const cy = 225;
    return (
      <svg
        viewBox="0 0 820 460"
        className="h-auto w-full select-none rounded-lg bg-slate-950"
        role="img"
        aria-label={`${standard.code} rotating machinery vibration diagram`}
      >
        <BlueprintDefs />
        <BlueprintFrame
          standard={standard}
          subtitle="Rotating shaft bearing pedestal with broadband RMS velocity vibration waveform"
        />

        {/* Bearing Pedestal Housing */}
        <path
          d="M 150 310 L 180 185 Q 230 140, 280 185 L 310 310 Z"
          fill="url(#cad-hatch)"
          stroke={strokePrimary}
          strokeWidth="2"
        />
        <circle
          cx="230"
          cy="225"
          r="38"
          fill="rgba(15, 23, 42, 0.95)"
          stroke="#94a3b8"
          strokeWidth="2"
        />
        <circle
          cx="230"
          cy="225"
          r="20"
          fill="url(#metal-fill)"
          stroke={strokePrimary}
          strokeWidth="2"
        />
        {/* Accelerometer Sensor */}
        <rect
          x="218"
          y="124"
          width="24"
          height="24"
          rx="3"
          fill="rgba(251, 191, 36, 0.25)"
          stroke="#fbbf24"
          strokeWidth="1.8"
        />
        <line
          x1="230"
          y1="124"
          x2="230"
          y2="98"
          stroke="#fbbf24"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />

        {/* Oscilloscope Broadband Velocity Waveform Box */}
        <g transform="translate(380, 118)">
          <rect
            x="0"
            y="0"
            width="370"
            height="210"
            rx="8"
            fill="rgba(15, 23, 42, 0.9)"
            stroke="rgba(71, 85, 105, 0.8)"
            strokeWidth="1.2"
          />
          <line
            x1="20"
            y1="105"
            x2="350"
            y2="105"
            stroke="rgba(148, 163, 184, 0.35)"
            strokeWidth="1"
            strokeDasharray="6 4"
          />
          <path
            d="M 24 105 Q 50 38, 76 105 T 128 105 T 180 105 T 232 105 T 284 105 T 336 105"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.2"
          />
          <line
            x1="24"
            y1="70"
            x2="346"
            y2="70"
            stroke="#fbbf24"
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
          <text
            x="342"
            y="64"
            textAnchor="end"
            fill="#fde68a"
            fontSize="10"
            fontFamily="monospace"
          >
            RMS LEVEL
          </text>
        </g>

        <DimensionBadge {...props} symbol="v_rms" x={565} y={365} tone="load" />
        <DimensionBadge {...props} symbol="f" x={445} y={102} />
        <DimensionBadge {...props} symbol="n" x={230} y={355} />
        <DimensionBadge {...props} symbol="v_lim" x={665} y={102} tone="load" />
        <DimensionBadge {...props} symbol="P_kW" x={230} y={400} tone="load" />
      </svg>
    );
  }

  // Rolling Bearing Cross-Section Mode (ISO 281)
  const p = getVarNumber(values, standard, ["p"], 3);
  const isRoller = p > 3.1;
  const cx = 410;
  const cy = 235;

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} rolling bearing cross-section diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle={`${isRoller ? "Cylindrical/Tapered Roller" : "Deep-Groove Ball"} bearing cross-section with radial (Fr) & axial (Fa) load vectors`}
      />

      {/* Shaft Axis Centerline */}
      <line
        x1="150"
        y1={cy}
        x2="670"
        y2={cy}
        stroke="rgba(148, 163, 184, 0.45)"
        strokeWidth="1.2"
        strokeDasharray="10 4 2 4"
      />

      {/* Upper & Lower Bearing Cross-Section Halves */}
      {[-1, 1].map((dir) => {
        const yOuterTop = cy + dir * 102;
        const yOuterBot = cy + dir * 70;
        const yInnerTop = cy + dir * 32;
        const yInnerBot = cy + dir * 12;
        const yRoll = cy + dir * 51;

        return (
          <g key={dir}>
            {/* Outer Ring */}
            <rect
              x={cx - 56}
              y={Math.min(yOuterTop, yOuterBot)}
              width="112"
              height={Math.abs(yOuterTop - yOuterBot)}
              rx="3"
              fill="url(#cad-hatch)"
              stroke={strokePrimary}
              strokeWidth="2"
            />
            {/* Inner Ring */}
            <rect
              x={cx - 56}
              y={Math.min(yInnerTop, yInnerBot)}
              width="112"
              height={Math.abs(yInnerTop - yInnerBot)}
              rx="3"
              fill="url(#cad-hatch)"
              stroke={strokePrimary}
              strokeWidth="2"
            />
            {/* Rolling Element */}
            {isRoller ? (
              <rect
                x={cx - 32}
                y={yRoll - 18}
                width="64"
                height="36"
                rx="6"
                fill="url(#metal-fill)"
                stroke="#e2e8f0"
                strokeWidth="2"
              />
            ) : (
              <circle
                cx={cx}
                cy={yRoll}
                r="20"
                fill="url(#metal-fill)"
                stroke="#e2e8f0"
                strokeWidth="2"
              />
            )}
          </g>
        );
      })}

      {/* Radial Load Vector (Fr) */}
      <line
        x1={cx}
        y1="66"
        x2={cx}
        y2="124"
        stroke="#fbbf24"
        strokeWidth="2.6"
        markerEnd="url(#load-arrow-amber)"
      />
      {/* Axial Load Vector (Fa) */}
      <line
        x1="250"
        y1={cy}
        x2="338"
        y2={cy}
        stroke="#fbbf24"
        strokeWidth="2.4"
        markerEnd="url(#load-arrow-amber)"
      />
      {/* Rotation Speed Arc (n) */}
      <path
        d="M 538 190 A 56 56 0 0 1 538 280"
        fill="none"
        stroke="#38bdf8"
        strokeWidth="2"
        markerEnd="url(#load-arrow-sky)"
      />

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="C" x={190} y={120} />
      <DimensionBadge {...props} symbol="p" x={190} y={162} />
      <DimensionBadge {...props} symbol="Fr" x={cx + 96} y={92} tone="load" />
      <DimensionBadge {...props} symbol="Fa" x={225} y={272} tone="load" />
      <DimensionBadge {...props} symbol="P" x={635} y={136} tone="load" />
      <DimensionBadge {...props} symbol="n" x={635} y={235} tone="load" />
    </svg>
  );
}
