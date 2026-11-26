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

export function FastenerThreadDiagram(props: DiagramProps) {
  const { standard, values, warnings, highlightedSymbol } = props;

  const d = Math.max(2, getVarNumber(values, standard, ["d"], 10));
  const P = Math.max(0.25, getVarNumber(values, standard, ["P"], 1.5));

  const pitchPx = clamp(P * 38, 44, 90);
  const threadH = clamp(pitchPx * 0.62, 26, 56);
  const shankTopY = 230;
  const crestY = shankTopY - threadH;
  const pitchLineY = shankTopY - threadH * 0.5;
  const startX = 165;
  const teethCount = 5;

  // Build authentic 60-degree ISO metric external thread sawtooth with flat crests and rounded roots
  const pathParts: string[] = [`M ${startX} 352`, `L ${startX} ${shankTopY}`];
  for (let i = 0; i < teethCount; i++) {
    const x0 = startX + i * pitchPx;
    const xFlank1 = x0 + pitchPx * 0.36;
    const xCrestEnd = x0 + pitchPx * 0.52;
    const xRootStart = x0 + pitchPx * 0.88;
    const xNext = x0 + pitchPx;
    pathParts.push(
      `L ${xFlank1.toFixed(1)} ${crestY.toFixed(1)}`,
      `L ${xCrestEnd.toFixed(1)} ${crestY.toFixed(1)}`,
      `L ${xRootStart.toFixed(1)} ${shankTopY.toFixed(1)}`,
      `L ${xNext.toFixed(1)} ${shankTopY.toFixed(1)}`
    );
  }
  const endX = startX + teethCount * pitchPx;
  pathParts.push(`L ${endX.toFixed(1)} 352`, "Z");

  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} ISO metric external screw thread diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle={`ISO 60° metric thread profile (M${d} × ${P}) showing major, pitch, and minor diameter references`}
      />

      {/* Thread Axis */}
      <line
        x1="110"
        y1="352"
        x2="710"
        y2="352"
        stroke="rgba(148, 163, 184, 0.5)"
        strokeWidth="1.2"
        strokeDasharray="10 4 2 4"
      />
      <text
        x="118"
        y="344"
        fill="#64748b"
        fontSize="10"
        fontFamily="monospace"
      >
        THREAD AXIS
      </text>

      {/* Threaded Bolt Section */}
      <path
        d={pathParts.join(" ")}
        fill="url(#cad-hatch)"
        stroke={strokePrimary}
        strokeWidth="2"
      />

      {/* Pitch Diameter Reference Line (d2) */}
      <line
        x1={startX - 24}
        y1={pitchLineY}
        x2={endX + 40}
        y2={pitchLineY}
        stroke="#34d399"
        strokeWidth="1.4"
        strokeDasharray="6 3"
      />
      <text
        x={endX + 46}
        y={pitchLineY + 4}
        fill="#34d399"
        fontSize="10.5"
        fontFamily="monospace"
      >
        d2 (Pitch)
      </text>

      {/* Minor Diameter Reference Line (d3) */}
      <line
        x1={startX - 24}
        y1={shankTopY}
        x2={endX + 40}
        y2={shankTopY}
        stroke="#94a3b8"
        strokeWidth="1.1"
        strokeDasharray="4 4"
      />
      <text
        x={endX + 46}
        y={shankTopY + 4}
        fill="#94a3b8"
        fontSize="10.5"
        fontFamily="monospace"
      >
        d3 (Minor)
      </text>

      {/* Pitch Dimension Line (P) */}
      <line
        x1={startX + pitchPx * 0.44}
        y1={crestY - 6}
        x2={startX + pitchPx * 0.44}
        y2="118"
        stroke="rgba(148, 163, 184, 0.45)"
        strokeWidth="0.9"
      />
      <line
        x1={startX + pitchPx * 1.44}
        y1={crestY - 6}
        x2={startX + pitchPx * 1.44}
        y2="118"
        stroke="rgba(148, 163, 184, 0.45)"
        strokeWidth="0.9"
      />
      <DimLine
        x1={startX + pitchPx * 0.44 + 3}
        y1="126"
        x2={startX + pitchPx * 1.44 - 3}
        y2="126"
        active={highlightedSymbol === "P"}
      />

      {/* Major Diameter Dimension (d/2 from axis to crest) */}
      <DimLine
        x1="132"
        y1={crestY}
        x2="132"
        y2="350"
        active={highlightedSymbol === "d"}
      />

      {/* 60 deg Flank Angle Annotation */}
      <text
        x={startX + pitchPx * 2.44}
        y={crestY - 12}
        textAnchor="middle"
        fill="#cbd5e1"
        fontSize="11"
        fontFamily="monospace"
      >
        60°
      </text>

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="d" x={125} y={145} />
      <DimensionBadge {...props} symbol="P" x={startX + pitchPx} y={96} />
      <DimensionBadge {...props} symbol="Sp" x={665} y={118} tone="load" />
      <DimensionBadge {...props} symbol="Rm" x={665} y={160} tone="load" />
    </svg>
  );
}
