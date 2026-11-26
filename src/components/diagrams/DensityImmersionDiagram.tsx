"use client";

import React from "react";
import {
  BlueprintDefs,
  BlueprintFrame,
  DimensionBadge,
  type DiagramProps,
} from "./diagramUtils";

export function DensityImmersionDiagram(props: DiagramProps) {
  const { standard, warnings } = props;
  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} Archimedes buoyancy density immersion diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle="Archimedes buoyancy displacement setup: mass in air (a) vs. immersed in liquid (b)"
      />

      {/* Left Panel: Weighing in Air */}
      <g transform="translate(80, 92)">
        <rect
          x="0"
          y="0"
          width="280"
          height="310"
          rx="10"
          fill="rgba(15, 23, 42, 0.72)"
          stroke="rgba(71, 85, 105, 0.7)"
          strokeWidth="1.2"
        />
        <text
          x="140"
          y="24"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="11"
          fontFamily="monospace"
          fontWeight="600"
        >
          STEP 1: MASS IN AIR
        </text>
        {/* Analytical Balance Beam */}
        <line
          x1="70"
          y1="62"
          x2="210"
          y2="62"
          stroke="#cbd5e1"
          strokeWidth="3"
        />
        <polygon points="140,42 130,62 150,62" fill="#94a3b8" />
        {/* Suspension Wire */}
        <line
          x1="140"
          y1="62"
          x2="140"
          y2="160"
          stroke="#94a3b8"
          strokeWidth="1.5"
          strokeDasharray="4 2"
        />
        {/* Suspended Specimen */}
        <rect
          x="108"
          y="160"
          width="64"
          height="54"
          rx="6"
          fill="url(#metal-fill)"
          stroke={strokePrimary}
          strokeWidth="2"
        />
        <text
          x="140"
          y="191"
          textAnchor="middle"
          fill="#e0f2fe"
          fontSize="11"
          fontFamily="monospace"
        >
          SAMPLE
        </text>
      </g>

      {/* Right Panel: Immersed in Liquid */}
      <g transform="translate(440, 92)">
        <rect
          x="0"
          y="0"
          width="300"
          height="310"
          rx="10"
          fill="rgba(15, 23, 42, 0.72)"
          stroke="rgba(71, 85, 105, 0.7)"
          strokeWidth="1.2"
        />
        <text
          x="150"
          y="24"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="11"
          fontFamily="monospace"
          fontWeight="600"
        >
          STEP 2: IMMERSED IN LIQUID
        </text>
        {/* Analytical Balance Beam */}
        <line
          x1="80"
          y1="62"
          x2="220"
          y2="62"
          stroke="#cbd5e1"
          strokeWidth="3"
        />
        <polygon points="150,42 140,62 160,62" fill="#94a3b8" />
        {/* Wire */}
        <line
          x1="150"
          y1="62"
          x2="150"
          y2="184"
          stroke="#fbbf24"
          strokeWidth="1.6"
        />
        {/* Beaker + Liquid */}
        <path
          d="M 74 134 L 74 282 Q 74 290, 82 290 L 218 290 Q 226 290, 226 282 L 226 134"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2"
        />
        <rect
          x="76"
          y="156"
          width="148"
          height="132"
          rx="4"
          fill="url(#liquid-fill)"
        />
        <line
          x1="76"
          y1="156"
          x2="224"
          y2="156"
          stroke="#38bdf8"
          strokeWidth="1.5"
        />
        {/* Immersed Specimen */}
        <rect
          x="118"
          y="184"
          width="64"
          height="54"
          rx="6"
          fill="url(#metal-fill)"
          stroke={strokePrimary}
          strokeWidth="2"
        />
        {/* Buoyancy Upthrust Vector */}
        <line
          x1="100"
          y1="238"
          x2="100"
          y2="180"
          stroke="#34d399"
          strokeWidth="2"
          markerEnd="url(#load-arrow-sky)"
        />
      </g>

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="a" x={220} y={352} />
      <DimensionBadge {...props} symbol="w" x={515} y={196} />
      <DimensionBadge {...props} symbol="b" x={590} y={356} />
      <DimensionBadge {...props} symbol="rhoL" x={662} y={248} tone="load" />
    </svg>
  );
}
