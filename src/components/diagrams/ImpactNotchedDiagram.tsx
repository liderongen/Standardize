"use client";

import React from "react";
import {
  BlueprintDefs,
  BlueprintFrame,
  DimensionBadge,
  DimLine,
  clamp,
  getVarNumber,
  type DiagramProps,
} from "./diagramUtils";

export function ImpactNotchedDiagram(props: DiagramProps) {
  const { standard, values, warnings, highlightedSymbol } = props;

  const h = Math.max(1, getVarNumber(values, standard, ["h"], 10));
  const b = Math.max(1, getVarNumber(values, standard, ["b"], 4));
  const bN = clamp(getVarNumber(values, standard, ["bN"], 8), 0.5, h);

  const barCx = 365;
  const barBotY = 360;
  const barHeightPx = 220;
  const barTopY = barBotY - barHeightPx;
  const barWidthPx = clamp(h * 7, 46, 92);
  const barLeftX = barCx - barWidthPx / 2;
  const barRightX = barCx + barWidthPx / 2;

  const notchRatio = clamp(1 - bN / Math.max(0.1, h), 0.08, 0.65);
  const notchDepthPx = Math.round(barWidthPx * notchRatio);
  const notchY = barBotY - 102;
  const notchHalfOpen = clamp(notchDepthPx * 0.72, 8, 22);

  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} Izod notched impact specimen diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle="Cantilever Izod V-notched impact specimen with vise clamp and pendulum striker"
      />

      {/* Clamping Vise Jaws */}
      <rect
        x={barLeftX - 78}
        y={notchY + 12}
        width="76"
        height={barBotY - notchY - 4}
        fill="url(#cad-hatch)"
        stroke="#64748b"
        strokeWidth="1.6"
      />
      <rect
        x={barRightX + 2}
        y={notchY + 12}
        width="76"
        height={barBotY - notchY - 4}
        fill="url(#cad-hatch)"
        stroke="#64748b"
        strokeWidth="1.6"
      />
      <text
        x={barLeftX - 40}
        y={barBotY - 14}
        textAnchor="middle"
        fill="#94a3b8"
        fontSize="10"
        fontFamily="monospace"
      >
        VISE
      </text>

      {/* V-Notched Vertical Bar */}
      <path
        d={[
          `M ${barLeftX} ${barTopY}`,
          `L ${barRightX} ${barTopY}`,
          `L ${barRightX} ${barBotY}`,
          `L ${barLeftX} ${barBotY}`,
          `L ${barLeftX} ${notchY + notchHalfOpen}`,
          `L ${barLeftX + notchDepthPx} ${notchY}`,
          `L ${barLeftX} ${notchY - notchHalfOpen}`,
          "Z",
        ].join(" ")}
        fill="url(#metal-fill)"
        stroke={strokePrimary}
        strokeWidth="2"
      />

      {/* Pendulum Striker Swing Arc */}
      <path
        d={`M 130 120 Q 210 198, ${barLeftX - 18} ${barTopY + 46}`}
        fill="none"
        stroke="#fbbf24"
        strokeWidth="2.2"
        strokeDasharray="6 4"
        markerEnd="url(#load-arrow-amber)"
      />
      {/* Striker Hammer Head */}
      <g transform={`translate(${barLeftX - 78}, ${barTopY + 30})`}>
        <path
          d="M 0 0 L 42 0 L 54 14 L 42 28 L 0 28 Z"
          fill="rgba(251, 191, 36, 0.22)"
          stroke="#fbbf24"
          strokeWidth="1.8"
        />
        <text
          x="22"
          y="17"
          textAnchor="middle"
          fill="#fef3c7"
          fontSize="9"
          fontFamily="monospace"
          fontWeight="700"
        >
          STRIKER
        </text>
      </g>

      {/* Dimension Lines: Total Width/Depth h & Remaining Width bN */}
      <DimLine
        x1={barLeftX}
        y1={barTopY - 22}
        x2={barRightX}
        y2={barTopY - 22}
        active={highlightedSymbol === "h"}
      />
      <line
        x1={barLeftX + notchDepthPx}
        y1={notchY}
        x2={barLeftX + notchDepthPx}
        y2={barBotY + 32}
        stroke="rgba(52, 211, 153, 0.5)"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <DimLine
        x1={barLeftX + notchDepthPx}
        y1={barBotY + 26}
        x2={barRightX}
        y2={barBotY + 26}
        active={highlightedSymbol === "bN"}
      />

      {/* Side Thickness Inset (b) */}
      <g transform="translate(615, 130)">
        <rect
          x="0"
          y="0"
          width="156"
          height="168"
          rx="8"
          fill="rgba(15, 23, 42, 0.85)"
          stroke="rgba(71, 85, 105, 0.75)"
          strokeWidth="1.1"
        />
        <text
          x="78"
          y="20"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10"
          fontFamily="monospace"
        >
          NOTCH SECTION
        </text>
        <rect
          x={78 - clamp(b * 6, 16, 46) / 2}
          y="46"
          width={clamp(b * 6, 16, 46)}
          height="88"
          fill="url(#cad-hatch)"
          stroke={strokePrimary}
          strokeWidth="2"
        />
        <DimLine
          x1={78 - clamp(b * 6, 16, 46) / 2}
          y1="148"
          x2={78 + clamp(b * 6, 16, 46) / 2}
          y2="148"
          active={highlightedSymbol === "b"}
        />
      </g>

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="h" x={barCx} y={96} />
      <DimensionBadge {...props} symbol="bN" x={barCx + 36} y={415} />
      <DimensionBadge {...props} symbol="b" x={693} y={328} />
      <DimensionBadge {...props} symbol="Ec" x={162} y={108} tone="load" />
    </svg>
  );
}
