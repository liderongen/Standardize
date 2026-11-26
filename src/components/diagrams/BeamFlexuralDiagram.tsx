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

export function BeamFlexuralDiagram(props: DiagramProps) {
  const { standard, values, warnings, highlightedSymbol } = props;

  const L = Math.max(10, getVarNumber(values, standard, ["L"], 64));
  const d = Math.max(0.5, getVarNumber(values, standard, ["d"], 4));
  const D = Math.max(0, getVarNumber(values, standard, ["D"], 3.2));

  const cx = 370;
  const beamTopY = 205;
  const spanPx = clamp(L * 4.5, 220, 420);
  const overhangPx = 46;
  const halfSpan = spanPx / 2;
  const beamH = clamp(d * 6.5, 16, 52);
  const deflectPx = clamp((D / Math.max(1, L)) * 420, 6, 48);

  const leftSupX = cx - halfSpan;
  const rightSupX = cx + halfSpan;
  const beamLeftX = leftSupX - overhangPx;
  const beamRightX = rightSupX + overhangPx;
  const beamBotY = beamTopY + beamH;
  const rollerR = 14;

  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} 3-point flexural bending diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle="3-point bending beam on cylindrical roller supports with central loading nose"
      />

      {/* Vertical Centerline */}
      <line
        x1={cx}
        y1="78"
        x2={cx}
        y2="370"
        stroke="rgba(148, 163, 184, 0.35)"
        strokeWidth="1"
        strokeDasharray="8 4 2 4"
      />

      {/* Undeflected Beam Ghost Reference */}
      <rect
        x={beamLeftX}
        y={beamTopY}
        width={beamRightX - beamLeftX}
        height={beamH}
        fill="none"
        stroke="rgba(148, 163, 184, 0.25)"
        strokeWidth="1"
        strokeDasharray="4 4"
      />

      {/* Deflected Beam Specimen */}
      <path
        d={[
          `M ${beamLeftX} ${beamTopY}`,
          `Q ${cx} ${beamTopY + deflectPx * 1.4}, ${beamRightX} ${beamTopY}`,
          `L ${beamRightX} ${beamBotY}`,
          `Q ${cx} ${beamBotY + deflectPx * 1.4}, ${beamLeftX} ${beamBotY}`,
          "Z",
        ].join(" ")}
        fill="url(#metal-fill)"
        stroke={strokePrimary}
        strokeWidth="2"
      />

      {/* Central Loading Nose */}
      <path
        d={`M ${cx - 14} ${beamTopY - 38 + deflectPx * 0.7} L ${cx + 14} ${beamTopY - 38 + deflectPx * 0.7} L ${cx + 14} ${beamTopY - 12 + deflectPx * 0.7} A 14 14 0 0 1 ${cx - 14} ${beamTopY - 12 + deflectPx * 0.7} Z`}
        fill="rgba(251, 191, 36, 0.2)"
        stroke="#fbbf24"
        strokeWidth="2"
      />
      {/* Central Force Arrow */}
      <line
        x1={cx}
        y1="82"
        x2={cx}
        y2={beamTopY - 44 + deflectPx * 0.7}
        stroke="#fbbf24"
        strokeWidth="2.6"
        markerEnd="url(#load-arrow-amber)"
      />

      {/* Left & Right Roller Supports */}
      {[leftSupX, rightSupX].map((sx, idx) => (
        <g key={idx}>
          <circle
            cx={sx}
            cy={beamBotY + rollerR}
            r={rollerR}
            fill="rgba(30, 41, 59, 0.9)"
            stroke="#94a3b8"
            strokeWidth="2"
          />
          <circle cx={sx} cy={beamBotY + rollerR} r="3" fill="#94a3b8" />
          <path
            d={`M ${sx - 20} ${beamBotY + rollerR * 2} L ${sx + 20} ${beamBotY + rollerR * 2} L ${sx + 24} ${beamBotY + rollerR * 2 + 12} L ${sx - 24} ${beamBotY + rollerR * 2 + 12} Z`}
            fill="url(#cad-hatch)"
            stroke="#64748b"
            strokeWidth="1.2"
          />
        </g>
      ))}

      {/* Support Span Dimension Line (L) */}
      <line
        x1={leftSupX}
        y1={beamBotY + rollerR * 2 + 16}
        x2={leftSupX}
        y2="364"
        stroke="rgba(148, 163, 184, 0.45)"
        strokeWidth="0.9"
      />
      <line
        x1={rightSupX}
        y1={beamBotY + rollerR * 2 + 16}
        x2={rightSupX}
        y2="364"
        stroke="rgba(148, 163, 184, 0.45)"
        strokeWidth="0.9"
      />
      <DimLine
        x1={leftSupX + 4}
        y1="352"
        x2={rightSupX - 4}
        y2="352"
        active={highlightedSymbol === "L"}
      />

      {/* Midspan Deflection Indicator (D) */}
      <DimLine
        x1={cx + 28}
        y1={beamTopY}
        x2={cx + 28}
        y2={beamTopY + Math.max(12, deflectPx * 0.72)}
        active={highlightedSymbol === "D"}
      />

      {/* Cross-Section B-B Inset (Width b & Thickness d) */}
      <g transform="translate(650, 140)">
        <rect
          x="0"
          y="0"
          width="140"
          height="145"
          rx="8"
          fill="rgba(15, 23, 42, 0.85)"
          stroke="rgba(71, 85, 105, 0.75)"
          strokeWidth="1.1"
        />
        <text
          x="70"
          y="20"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10"
          fontFamily="monospace"
        >
          CROSS-SECTION
        </text>
        <rect
          x="32"
          y="54"
          width="76"
          height={clamp(beamH, 18, 44)}
          fill="url(#cad-hatch)"
          stroke={strokePrimary}
          strokeWidth="2"
        />
        <DimLine
          x1="32"
          y1="42"
          x2="108"
          y2="42"
          active={highlightedSymbol === "b"}
        />
        <DimLine
          x1="120"
          y1="54"
          x2="120"
          y2={54 + clamp(beamH, 18, 44)}
          active={highlightedSymbol === "d"}
        />
      </g>

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="F" x={cx + 98} y={102} tone="load" />
      <DimensionBadge {...props} symbol="L" x={cx} y={388} />
      <DimensionBadge {...props} symbol="D" x={cx + 108} y={290} tone="load" />
      <DimensionBadge {...props} symbol="b" x={720} y={118} />
      <DimensionBadge {...props} symbol="d" x={720} y={310} />
    </svg>
  );
}
