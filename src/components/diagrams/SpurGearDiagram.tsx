"use client";

import React from "react";
import {
  BlueprintDefs,
  BlueprintFrame,
  DimensionBadge,
  clamp,
  getVarNumber,
  type DiagramProps,
} from "./diagramUtils";

function buildGearTeethPath(
  cx: number,
  cy: number,
  pitchR: number,
  teethCount: number,
  phaseOffsetRad = 0
): string {
  const n = Math.round(clamp(teethCount, 10, 44));
  const addendum = clamp(pitchR * 0.095, 5, 11);
  const dedendum = addendum * 1.2;
  const rOut = pitchR + addendum;
  const rRoot = Math.max(12, pitchR - dedendum);
  const step = (Math.PI * 2) / n;
  const pts: string[] = [];

  for (let i = 0; i < n; i++) {
    const a0 = phaseOffsetRad + i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.78;

    const p = [
      [cx + rRoot * Math.cos(a0), cy + rRoot * Math.sin(a0)],
      [cx + rRoot * Math.cos(a1), cy + rRoot * Math.sin(a1)],
      [cx + rOut * Math.cos(a2), cy + rOut * Math.sin(a2)],
      [cx + rOut * Math.cos(a3), cy + rOut * Math.sin(a3)],
      [cx + rRoot * Math.cos(a4), cy + rRoot * Math.sin(a4)],
    ];
    for (const [x, y] of p) {
      pts.push(`${pts.length === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
  }
  return `${pts.join(" ")} Z`;
}

export function SpurGearDiagram(props: DiagramProps) {
  const { standard, values, warnings } = props;

  const z1 = clamp(getVarNumber(values, standard, ["z1"], 20), 8, 120);
  const z2 = clamp(getVarNumber(values, standard, ["z2"], 40), 8, 160);
  const alphaDeg = clamp(getVarNumber(values, standard, ["alpha"], 20), 10, 35);

  const totalZ = z1 + z2;
  const centerDistPx = 225;
  const r1 = clamp((z1 / totalZ) * centerDistPx, 48, 125);
  const r2 = clamp(centerDistPx - r1, 68, 158);

  const cy = 242;
  const cx1 = 410 - r2 * 0.55;
  const cx2 = cx1 + r1 + r2;
  const pitchContactX = cx1 + r1;

  const alphaRad = (alphaDeg * Math.PI) / 180;
  const loaLen = 96;
  const loaDx = loaLen * Math.sin(alphaRad);
  const loaDy = loaLen * Math.cos(alphaRad);

  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} involute spur gear pair mesh diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle="External involute gear pair showing pitch circles, pressure angle line of action, and pinion torque"
      />

      {/* Horizontal Centerline */}
      <line
        x1="90"
        y1={cy}
        x2="730"
        y2={cy}
        stroke="rgba(148, 163, 184, 0.35)"
        strokeWidth="1"
        strokeDasharray="10 4 2 4"
      />

      {/* Pinion (Gear 1) */}
      <path
        d={buildGearTeethPath(cx1, cy, r1, z1, 0)}
        fill="url(#metal-fill)"
        stroke={strokePrimary}
        strokeWidth="1.8"
      />
      <circle
        cx={cx1}
        cy={cy}
        r={r1}
        fill="none"
        stroke="#34d399"
        strokeWidth="1.4"
        strokeDasharray="5 3"
      />
      <circle
        cx={cx1}
        cy={cy}
        r={Math.max(12, r1 * 0.25)}
        fill="#020617"
        stroke="#94a3b8"
        strokeWidth="1.5"
      />

      {/* Wheel (Gear 2) */}
      <path
        d={buildGearTeethPath(cx2, cy, r2, z2, Math.PI / Math.max(10, Math.min(44, z2)))}
        fill="rgba(30, 41, 59, 0.72)"
        stroke="#94a3b8"
        strokeWidth="1.8"
      />
      <circle
        cx={cx2}
        cy={cy}
        r={r2}
        fill="none"
        stroke="#34d399"
        strokeWidth="1.4"
        strokeDasharray="5 3"
      />
      <circle
        cx={cx2}
        cy={cy}
        r={Math.max(16, r2 * 0.22)}
        fill="#020617"
        stroke="#94a3b8"
        strokeWidth="1.5"
      />

      {/* Pitch Point & Line of Action */}
      <line
        x1={pitchContactX - loaDx}
        y1={cy - loaDy}
        x2={pitchContactX + loaDx}
        y2={cy + loaDy}
        stroke="#fbbf24"
        strokeWidth="1.8"
        strokeDasharray="4 3"
      />
      <circle cx={pitchContactX} cy={cy} r="4.5" fill="#fbbf24" />

      {/* Pinion Torque Arc */}
      <path
        d={`M ${cx1 - 24} ${cy - 32} A 38 38 0 0 1 ${cx1 + 26} ${cy - 28}`}
        fill="none"
        stroke="#fbbf24"
        strokeWidth="2.2"
        markerEnd="url(#load-arrow-amber)"
      />

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="mn" x={155} y={108} />
      <DimensionBadge {...props} symbol="z1" x={cx1} y={392} />
      <DimensionBadge {...props} symbol="z2" x={cx2} y={392} />
      <DimensionBadge {...props} symbol="b" x={665} y={108} />
      <DimensionBadge {...props} symbol="alpha" x={pitchContactX} y={104} />
      <DimensionBadge {...props} symbol="T" x={155} y={162} tone="load" />
    </svg>
  );
}
