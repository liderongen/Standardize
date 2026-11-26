"use client";

import React from "react";
import {
  BlueprintDefs,
  BlueprintFrame,
  DimensionBadge,
  DimLine,
  clamp,
  findVariable,
  getVarNumber,
  type DiagramProps,
} from "./diagramUtils";

export function HardnessIndenterDiagram(props: DiagramProps) {
  const { standard, values, warnings, highlightedSymbol } = props;

  const isShoreMode = Boolean(findVariable(standard, "dd"));
  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  if (isShoreMode) {
    const dd = clamp(getVarNumber(values, standard, ["dd"], 1.25), 0, 2.5);
    const penPx = clamp((dd / 2.5) * 68, 4, 68);
    const surfaceY = 258;
    const cx = 410;

    return (
      <svg
        viewBox="0 0 820 460"
        className="h-auto w-full select-none rounded-lg bg-slate-950"
        role="img"
        aria-label={`${standard.code} Shore durometer indenter diagram`}
      >
        <BlueprintDefs />
        <BlueprintFrame
          standard={standard}
          subtitle="Durometer presser foot and spring-loaded indenter penetration schematic"
        />

        {/* Elastomer / Polymer Specimen */}
        <rect
          x="190"
          y={surfaceY}
          width="440"
          height="112"
          fill="url(#cad-hatch)"
          stroke={strokePrimary}
          strokeWidth="2"
        />
        {/* Indentation Cavity */}
        <polygon
          points={`${cx - 16},${surfaceY} ${cx + 16},${surfaceY} ${cx + 5},${surfaceY + penPx} ${cx - 5},${surfaceY + penPx}`}
          fill="#020617"
          stroke="#fbbf24"
          strokeWidth="1.5"
        />

        {/* Presser Foot */}
        <rect
          x={cx - 110}
          y={surfaceY - 26}
          width="90"
          height="26"
          fill="rgba(51, 65, 85, 0.8)"
          stroke="#94a3b8"
          strokeWidth="1.8"
        />
        <rect
          x={cx + 20}
          y={surfaceY - 26}
          width="90"
          height="26"
          fill="rgba(51, 65, 85, 0.8)"
          stroke="#94a3b8"
          strokeWidth="1.8"
        />

        {/* Indenter Pin */}
        <polygon
          points={`${cx - 12},120 ${cx + 12},120 ${cx + 12},${surfaceY} ${cx + 5},${surfaceY + penPx} ${cx - 5},${surfaceY + penPx} ${cx - 12},${surfaceY}`}
          fill="url(#metal-fill)"
          stroke="#fbbf24"
          strokeWidth="2"
        />
        {/* Spring Force Arrow */}
        <line
          x1={cx}
          y1="74"
          x2={cx}
          y2="112"
          stroke="#fbbf24"
          strokeWidth="2.4"
          markerEnd="url(#load-arrow-amber)"
        />

        {/* Penetration Depth Dimension */}
        <DimLine
          x1={cx + 42}
          y1={surfaceY}
          x2={cx + 42}
          y2={surfaceY + penPx}
          active={highlightedSymbol === "dd"}
        />

        <DimensionBadge {...props} symbol="dd" x={cx + 135} y={surfaceY + penPx / 2} />
        {findVariable(standard, "F") && (
          <DimensionBadge {...props} symbol="F" x={cx + 95} y={92} tone="load" />
        )}
      </svg>
    );
  }

  // Vickers Diamond Pyramid Indentation Mode
  const d1 = Math.max(0.01, getVarNumber(values, standard, ["d1"], 0.12));
  const d2 = Math.max(0.01, getVarNumber(values, standard, ["d2"], 0.12));
  const maxD = Math.max(d1, d2, 0.01);
  const rx = clamp((d1 / maxD) * 86, 42, 88);
  const ry = clamp((d2 / maxD) * 86, 42, 88);

  const planCx = 560;
  const planCy = 238;
  const elevCx = 230;
  const surfaceY = 268;

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} Vickers diamond pyramid hardness diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle="Vickers 136° diamond pyramid indenter elevation and optical indentation plan view"
      />

      {/* Left Panel: Elevation View */}
      <rect
        x="82"
        y={surfaceY}
        width="296"
        height="100"
        fill="url(#cad-hatch)"
        stroke={strokePrimary}
        strokeWidth="2"
      />
      {/* 136 deg Diamond Pyramid */}
      <polygon
        points={`${elevCx - 66},186 ${elevCx + 66},186 ${elevCx},${surfaceY + 26}`}
        fill="url(#metal-fill)"
        stroke="#fbbf24"
        strokeWidth="2"
      />
      <text
        x={elevCx}
        y="214"
        textAnchor="middle"
        fill="#fde68a"
        fontSize="11"
        fontFamily="monospace"
      >
        136°
      </text>
      {/* Test Force Arrow */}
      <line
        x1={elevCx}
        y1="96"
        x2={elevCx}
        y2="178"
        stroke="#fbbf24"
        strokeWidth="2.6"
        markerEnd="url(#load-arrow-amber)"
      />

      {/* Right Panel: Plan View of Square Indentation */}
      <rect
        x="430"
        y="110"
        width="260"
        height="256"
        rx="10"
        fill="rgba(15, 23, 42, 0.85)"
        stroke="rgba(71, 85, 105, 0.75)"
        strokeWidth="1.2"
      />
      <text
        x={planCx}
        y="130"
        textAnchor="middle"
        fill="#94a3b8"
        fontSize="10"
        fontFamily="monospace"
      >
        OPTICAL PLAN VIEW (d1, d2)
      </text>

      {/* Diamond Indentation Rhombus */}
      <polygon
        points={`${planCx},${planCy - ry} ${planCx + rx},${planCy} ${planCx},${planCy + ry} ${planCx - rx},${planCy}`}
        fill="rgba(56, 189, 248, 0.2)"
        stroke={strokePrimary}
        strokeWidth="2"
      />
      {/* Diagonal Crosshairs */}
      <DimLine
        x1={planCx - rx + 3}
        y1={planCy}
        x2={planCx + rx - 3}
        y2={planCy}
        active={highlightedSymbol === "d1"}
      />
      <DimLine
        x1={planCx}
        y1={planCy - ry + 3}
        x2={planCx}
        y2={planCy + ry - 3}
        active={highlightedSymbol === "d2"}
      />

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="F" x={elevCx + 96} y={124} tone="load" />
      <DimensionBadge {...props} symbol="d1" x={planCx} y={396} />
      <DimensionBadge {...props} symbol="d2" x={734} y={planCy} />
    </svg>
  );
}
