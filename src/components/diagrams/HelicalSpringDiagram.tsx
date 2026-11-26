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

export function HelicalSpringDiagram(props: DiagramProps) {
  const { standard, values, warnings, highlightedSymbol } = props;

  const d = Math.max(0.4, getVarNumber(values, standard, ["d"], 3));
  const D = Math.max(4, getVarNumber(values, standard, ["D"], 24));
  const n = Math.round(clamp(getVarNumber(values, standard, ["n"], 8), 3, 14));

  const cx = 410;
  const topY = 128;
  const botY = 362;
  const spanH = botY - topY;
  const coilRadiusPx = clamp((D / Math.max(1, d)) * 10, 48, 108);
  const wireStrokePx = clamp(d * 2.1, 4.5, 11);
  const pitchPx = spanH / n;
  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  const frontSegments: React.ReactNode[] = [];
  const backSegments: React.ReactNode[] = [];

  for (let i = 0; i < n; i++) {
    const y0 = topY + i * pitchPx;
    const yMid = y0 + pitchPx * 0.5;
    const y1 = y0 + pitchPx;

    backSegments.push(
      <line
        key={`b-${i}`}
        x1={cx + coilRadiusPx}
        y1={y0}
        x2={cx - coilRadiusPx}
        y2={yMid}
        stroke="rgba(56, 189, 248, 0.35)"
        strokeWidth={wireStrokePx}
        strokeLinecap="round"
      />
    );
    frontSegments.push(
      <line
        key={`f-${i}`}
        x1={cx - coilRadiusPx}
        y1={yMid}
        x2={cx + coilRadiusPx}
        y2={y1}
        stroke={strokePrimary}
        strokeWidth={wireStrokePx}
        strokeLinecap="round"
      />
    );
  }

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} helical compression spring elevation diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle="Cylindrical helical compression spring elevation with coil pitch and axial load"
      />

      {/* Vertical Spring Centerline */}
      <line
        x1={cx}
        y1="72"
        x2={cx}
        y2="405"
        stroke="rgba(148, 163, 184, 0.4)"
        strokeWidth="1"
        strokeDasharray="10 4 2 4"
      />

      {/* Top & Bottom End Plates */}
      <rect
        x={cx - coilRadiusPx - 26}
        y={topY - 14}
        width={(coilRadiusPx + 26) * 2}
        height="12"
        rx="2"
        fill="url(#cad-hatch)"
        stroke="#94a3b8"
        strokeWidth="1.6"
      />
      <rect
        x={cx - coilRadiusPx - 26}
        y={botY + 2}
        width={(coilRadiusPx + 26) * 2}
        height="14"
        rx="2"
        fill="url(#cad-hatch)"
        stroke="#94a3b8"
        strokeWidth="1.6"
      />

      {/* Back & Front Helical Coils */}
      {backSegments}
      {frontSegments}

      {/* Axial Compression Load Arrow (F) */}
      <line
        x1={cx}
        y1="62"
        x2={cx}
        y2={topY - 22}
        stroke="#fbbf24"
        strokeWidth="2.8"
        markerEnd="url(#load-arrow-amber)"
      />

      {/* Free Length Dimension Line (L0) */}
      <DimLine
        x1={cx - coilRadiusPx - 58}
        y1={topY}
        x2={cx - coilRadiusPx - 58}
        y2={botY}
        active={highlightedSymbol === "L0"}
      />

      {/* Mean Coil Diameter Dimension Line (D) */}
      <DimLine
        x1={cx - coilRadiusPx}
        y1="400"
        x2={cx + coilRadiusPx}
        y2="400"
        active={highlightedSymbol === "D"}
      />

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="F" x={cx + 92} y={84} tone="load" />
      <DimensionBadge {...props} symbol="L0" x={182} y={245} />
      <DimensionBadge {...props} symbol="D" x={cx} y={428} />
      <DimensionBadge {...props} symbol="d" x={635} y={175} />
      <DimensionBadge {...props} symbol="n" x={635} y={230} />
      <DimensionBadge {...props} symbol="G" x={635} y={285} tone="load" />
    </svg>
  );
}
