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

export function ShaftHoleFitDiagram(props: DiagramProps) {
  const { standard, values, highlightedSymbol } = props;

  const ES = getVarNumber(values, standard, ["ES"], 25);
  const EI = getVarNumber(values, standard, ["EI"], 0);
  const es = getVarNumber(values, standard, ["es"], -9);
  const ei = getVarNumber(values, standard, ["ei"], -25);

  const zeroY = 235;
  const maxAbs = Math.max(Math.abs(ES), Math.abs(EI), Math.abs(es), Math.abs(ei), 30);
  const pxPerUm = 105 / maxAbs;

  const toY = (um: number) => clamp(zeroY - um * pxPerUm, 95, 375);

  const holeTopY = Math.min(toY(ES), toY(EI));
  const holeBotY = Math.max(toY(ES), toY(EI));
  const holeH = Math.max(8, holeBotY - holeTopY);

  const shaftTopY = Math.min(toY(es), toY(ei));
  const shaftBotY = Math.max(toY(es), toY(ei));
  const shaftH = Math.max(8, shaftBotY - shaftTopY);

  const minClearance = EI - es;
  const maxClearance = ES - ei;
  const fitClass =
    minClearance >= 0
      ? "CLEARANCE FIT"
      : maxClearance <= 0
        ? "INTERFERENCE FIT"
        : "TRANSITION FIT";
  const fitColor =
    minClearance >= 0
      ? "#34d399"
      : maxClearance <= 0
        ? "#f43f5e"
        : "#fbbf24";

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} ISO 286 shaft and hole tolerance zone diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle="ISO 286 fundamental deviations & tolerance zones relative to nominal zero line"
      />

      {/* Fit Classification Tag */}
      <g transform="translate(610, 28)">
        <rect
          x="0"
          y="0"
          width="180"
          height="26"
          rx="13"
          fill="rgba(15, 23, 42, 0.9)"
          stroke={fitColor}
          strokeWidth="1.4"
        />
        <text
          x="90"
          y="17"
          textAnchor="middle"
          fill={fitColor}
          fontSize="11"
          fontFamily="monospace"
          fontWeight="700"
        >
          {fitClass}
        </text>
      </g>

      {/* Nominal Diameter Reference Column (Left) */}
      <DimLine
        x1="145"
        y1={zeroY}
        x2="145"
        y2="412"
        active={highlightedSymbol === "D"}
      />
      <line
        x1="120"
        y1="412"
        x2="690"
        y2="412"
        stroke="rgba(148, 163, 184, 0.3)"
        strokeWidth="1"
        strokeDasharray="8 4 2 4"
      />
      <text
        x="160"
        y="404"
        fill="#64748b"
        fontSize="10"
        fontFamily="monospace"
      >
        SHAFT / BORE AXIS
      </text>

      {/* Zero Line (Nominal Size D) */}
      <line
        x1="120"
        y1={zeroY}
        x2="710"
        y2={zeroY}
        stroke="#e2e8f0"
        strokeWidth="1.8"
        strokeDasharray="8 4"
      />
      <text
        x="718"
        y={zeroY + 4}
        fill="#cbd5e1"
        fontSize="11"
        fontFamily="monospace"
        fontWeight="700"
      >
        0 (D)
      </text>

      {/* Hole Tolerance Zone Bar */}
      <rect
        x="275"
        y={holeTopY}
        width="104"
        height={holeH}
        fill="url(#cad-hatch)"
        stroke="#38bdf8"
        strokeWidth="2"
      />
      <text
        x="327"
        y={holeTopY - 8}
        textAnchor="middle"
        fill="#7dd3fc"
        fontSize="11"
        fontFamily="monospace"
        fontWeight="700"
      >
        HOLE ZONE
      </text>

      {/* Shaft Tolerance Zone Bar */}
      <rect
        x="455"
        y={shaftTopY}
        width="104"
        height={shaftH}
        fill="url(#cad-hatch-amber)"
        stroke="#fbbf24"
        strokeWidth="2"
      />
      <text
        x="507"
        y={shaftBotY + 16}
        textAnchor="middle"
        fill="#fde68a"
        fontSize="11"
        fontFamily="monospace"
        fontWeight="700"
      >
        SHAFT ZONE
      </text>

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="D" x={145} y={328} />
      <DimensionBadge {...props} symbol="ES" x={235} y={Math.max(88, holeTopY - 10)} />
      <DimensionBadge {...props} symbol="EI" x={235} y={Math.min(372, holeBotY + 24)} />
      <DimensionBadge {...props} symbol="es" x={630} y={Math.max(88, shaftTopY - 8)} tone="load" />
      <DimensionBadge {...props} symbol="ei" x={630} y={Math.min(372, shaftBotY + 22)} tone="load" />
    </svg>
  );
}
