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

export function OrificeFlowDiagram(props: DiagramProps) {
  const { standard, values, warnings, highlightedSymbol } = props;

  const D = Math.max(10, getVarNumber(values, standard, ["D"], 100));
  const d = clamp(getVarNumber(values, standard, ["d"], 60), 2, D * 0.92);
  const beta = clamp(d / D, 0.18, 0.85);

  const cy = 235;
  const pipeHalfH = 74;
  const boreHalfH = Math.round(pipeHalfH * beta);
  const pipeLeftX = 120;
  const pipeRightX = 700;
  const plateX = 398;
  const plateW = 14;
  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} concentric orifice plate flow diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle={`Concentric sharp-edged orifice plate (β = ${(d / D).toFixed(2)}) with upstream & downstream Δp taps`}
      />

      {/* Pipe Wall Cross-Sections */}
      <rect
        x={pipeLeftX}
        y={cy - pipeHalfH - 18}
        width={pipeRightX - pipeLeftX}
        height="18"
        fill="url(#cad-hatch)"
        stroke="#94a3b8"
        strokeWidth="1.8"
      />
      <rect
        x={pipeLeftX}
        y={cy + pipeHalfH}
        width={pipeRightX - pipeLeftX}
        height="18"
        fill="url(#cad-hatch)"
        stroke="#94a3b8"
        strokeWidth="1.8"
      />

      {/* Pipe Interior Flow Field */}
      <rect
        x={pipeLeftX}
        y={cy - pipeHalfH}
        width={pipeRightX - pipeLeftX}
        height={pipeHalfH * 2}
        fill="rgba(14, 165, 233, 0.08)"
      />

      {/* Concentric Orifice Plate (Upper & Lower Blades) */}
      <rect
        x={plateX}
        y={cy - pipeHalfH}
        width={plateW}
        height={pipeHalfH - boreHalfH}
        fill="url(#cad-hatch-amber)"
        stroke={strokePrimary}
        strokeWidth="2"
      />
      <rect
        x={plateX}
        y={cy + boreHalfH}
        width={plateW}
        height={pipeHalfH - boreHalfH}
        fill="url(#cad-hatch-amber)"
        stroke={strokePrimary}
        strokeWidth="2"
      />

      {/* Contracting Streamlines through Vena Contracta */}
      {[-0.58, 0, 0.58].map((f, idx) => (
        <path
          key={idx}
          d={`M ${pipeLeftX + 16} ${cy + f * pipeHalfH} C ${plateX - 45} ${cy + f * pipeHalfH}, ${plateX - 18} ${cy + f * boreHalfH * 0.85}, ${plateX + 42} ${cy + f * boreHalfH * 0.78} C ${plateX + 120} ${cy + f * boreHalfH * 0.82}, ${pipeRightX - 95} ${cy + f * pipeHalfH}, ${pipeRightX - 16} ${cy + f * pipeHalfH}`}
          fill="none"
          stroke="#38bdf8"
          strokeWidth={idx === 1 ? "1.6" : "1.2"}
          strokeDasharray={idx === 1 ? "none" : "6 4"}
          markerEnd="url(#load-arrow-sky)"
        />
      ))}

      {/* Upstream & Downstream Differential Pressure Taps */}
      <line
        x1={plateX - 46}
        y1={cy - pipeHalfH - 18}
        x2={plateX - 46}
        y2="98"
        stroke="#fbbf24"
        strokeWidth="1.8"
      />
      <line
        x1={plateX + 54}
        y1={cy - pipeHalfH - 18}
        x2={plateX + 54}
        y2="98"
        stroke="#fbbf24"
        strokeWidth="1.8"
      />
      <line
        x1={plateX - 46}
        y1="98"
        x2={plateX + 54}
        y2="98"
        stroke="#fbbf24"
        strokeWidth="1.8"
      />

      {/* Diameter Dimensions D and d */}
      <DimLine
        x1={pipeLeftX + 44}
        y1={cy - pipeHalfH + 3}
        x2={pipeLeftX + 44}
        y2={cy + pipeHalfH - 3}
        active={highlightedSymbol === "D"}
      />
      <DimLine
        x1={plateX + plateW + 18}
        y1={cy - boreHalfH + 2}
        x2={plateX + plateW + 18}
        y2={cy + boreHalfH - 2}
        active={highlightedSymbol === "d"}
      />

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="dp" x={plateX + 4} y={84} tone="load" />
      <DimensionBadge {...props} symbol="D" x={205} y={110} />
      <DimensionBadge {...props} symbol="d" x={528} y={110} />
      <DimensionBadge {...props} symbol="rho1" x={190} y={388} tone="load" />
      <DimensionBadge {...props} symbol="C" x={410} y={388} />
      <DimensionBadge {...props} symbol="eps" x={620} y={388} />
    </svg>
  );
}
