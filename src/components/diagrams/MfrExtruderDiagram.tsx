"use client";

import React from "react";
import {
  BlueprintDefs,
  BlueprintFrame,
  DimensionBadge,
  DimLine,
  findVariable,
  getVarNumber,
  type DiagramProps,
} from "./diagramUtils";

export function MfrExtruderDiagram(props: DiagramProps) {
  const { standard, values, warnings, highlightedSymbol } = props;
  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  const isDmaMode = Boolean(
    findVariable(standard, "sigma0") || findVariable(standard, "delta")
  );
  const isThermalPlateMode = Boolean(
    findVariable(standard, "Q") && findVariable(standard, "dT")
  );

  // Mode 2: Dynamic Mechanical Analysis (DMA)
  if (isDmaMode) {
    const deltaDeg = getVarNumber(values, standard, ["delta"], 15);
    const phaseShiftPx = (deltaDeg / 90) * 44;

    return (
      <svg
        viewBox="0 0 820 460"
        className="h-auto w-full select-none rounded-lg bg-slate-950"
        role="img"
        aria-label={`${standard.code} DMA viscoelastic phase-lag diagram`}
      >
        <BlueprintDefs />
        <BlueprintFrame
          standard={standard}
          subtitle="Dynamic Mechanical Analysis (DMA): oscillatory stress (σ0), strain (ε0), and phase lag (δ)"
        />

        {/* Oscilloscope Graph */}
        <rect
          x="105"
          y="96"
          width="610"
          height="250"
          rx="10"
          fill="rgba(15, 23, 42, 0.85)"
          stroke="rgba(71, 85, 105, 0.75)"
          strokeWidth="1.2"
        />
        <line
          x1="125"
          y1="221"
          x2="695"
          y2="221"
          stroke="rgba(148, 163, 184, 0.4)"
          strokeWidth="1"
          strokeDasharray="6 4"
        />
        {/* Stress Waveform (Amber) */}
        <path
          d="M 140 221 Q 200 112, 260 221 T 380 221 T 500 221 T 620 221"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.4"
        />
        {/* Strain Waveform (Sky Blue, shifted by phase angle delta) */}
        <path
          d={`M ${140 + phaseShiftPx} 221 Q ${200 + phaseShiftPx} 142, ${260 + phaseShiftPx} 221 T ${380 + phaseShiftPx} 221 T ${500 + phaseShiftPx} 221 T ${620 + phaseShiftPx} 221`}
          fill="none"
          stroke={strokePrimary}
          strokeWidth="2.4"
        />
        {/* Phase Lag Indicator */}
        <DimLine
          x1={200}
          y1="138"
          x2={200 + Math.max(12, phaseShiftPx)}
          y2="138"
          active={highlightedSymbol === "delta"}
        />

        <DimensionBadge {...props} symbol="sigma0" x={200} y={388} tone="load" />
        <DimensionBadge {...props} symbol="eps0" x={410} y={388} />
        <DimensionBadge {...props} symbol="delta" x={620} y={388} tone="load" />
      </svg>
    );
  }

  // Mode 3: Guarded Hot Plate Thermal Conductivity
  if (isThermalPlateMode) {
    return (
      <svg
        viewBox="0 0 820 460"
        className="h-auto w-full select-none rounded-lg bg-slate-950"
        role="img"
        aria-label={`${standard.code} guarded hot plate thermal conductivity diagram`}
      >
        <BlueprintDefs />
        <BlueprintFrame
          standard={standard}
          subtitle="Steady-state guarded hot plate apparatus with main heater, guard ring, specimen slab, and cold plate"
        />

        {/* Guard Ring Left & Right */}
        <rect
          x="160"
          y="132"
          width="74"
          height="32"
          fill="rgba(244, 63, 94, 0.2)"
          stroke="#fb7185"
          strokeWidth="1.6"
        />
        <rect
          x="586"
          y="132"
          width="74"
          height="32"
          fill="rgba(244, 63, 94, 0.2)"
          stroke="#fb7185"
          strokeWidth="1.6"
        />
        {/* Main Metering Hot Plate */}
        <rect
          x="244"
          y="132"
          width="332"
          height="32"
          fill="rgba(251, 146, 60, 0.28)"
          stroke="#fb923c"
          strokeWidth="2"
        />
        <text
          x="410"
          y="152"
          textAnchor="middle"
          fill="#fed7aa"
          fontSize="11"
          fontFamily="monospace"
          fontWeight="700"
        >
          MAIN METERING HOT PLATE (T1)
        </text>

        {/* Insulation Specimen Slab */}
        <rect
          x="160"
          y="168"
          width="500"
          height="92"
          fill="url(#cad-hatch)"
          stroke={strokePrimary}
          strokeWidth="2"
        />
        <text
          x="410"
          y="218"
          textAnchor="middle"
          fill="#e0f2fe"
          fontSize="12"
          fontFamily="monospace"
          fontWeight="600"
        >
          TEST SPECIMEN SLAB (Area A, Thickness d)
        </text>

        {/* Cold Plate */}
        <rect
          x="160"
          y="264"
          width="500"
          height="32"
          fill="rgba(56, 189, 248, 0.24)"
          stroke="#38bdf8"
          strokeWidth="2"
        />
        <text
          x="410"
          y="284"
          textAnchor="middle"
          fill="#bae6fd"
          fontSize="11"
          fontFamily="monospace"
          fontWeight="700"
        >
          COLD SINK PLATE (T2)
        </text>

        {/* Heat Flux Arrows */}
        {[290, 410, 530].map((hx) => (
          <line
            key={hx}
            x1={hx}
            y1="100"
            x2={hx}
            y2="126"
            stroke="#fbbf24"
            strokeWidth="2.2"
            markerEnd="url(#load-arrow-amber)"
          />
        ))}

        {/* Thickness Dimension */}
        <DimLine
          x1="686"
          y1="168"
          x2="686"
          y2="260"
          active={highlightedSymbol === "d"}
        />

        <DimensionBadge {...props} symbol="Q" x={410} y={84} tone="load" />
        <DimensionBadge {...props} symbol="d" x={734} y={214} />
        <DimensionBadge {...props} symbol="A" x={270} y={346} />
        <DimensionBadge {...props} symbol="dT" x={550} y={346} tone="load" />
      </svg>
    );
  }

  // Mode 1: Capillary Barrel / Die Extrusion Plastometer (MFR / MVR)
  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} melt flow rate capillary plastometer diagram`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle="Heated capillary barrel, piston deadweight, standard die orifice, and timed polymer extrudate"
      />

      {/* Heated Barrel Walls */}
      <rect
        x="312"
        y="148"
        width="44"
        height="172"
        fill="url(#cad-hatch)"
        stroke="#94a3b8"
        strokeWidth="1.8"
      />
      <rect
        x="464"
        y="148"
        width="44"
        height="172"
        fill="url(#cad-hatch)"
        stroke="#94a3b8"
        strokeWidth="1.8"
      />

      {/* Molten Polymer Chamber */}
      <rect
        x="356"
        y="186"
        width="108"
        height="112"
        fill="url(#liquid-fill)"
        stroke={strokePrimary}
        strokeWidth="1.6"
      />

      {/* Die Orifice */}
      <rect
        x="356"
        y="298"
        width="44"
        height="22"
        fill="#334155"
        stroke="#94a3b8"
        strokeWidth="1.4"
      />
      <rect
        x="420"
        y="298"
        width="44"
        height="22"
        fill="#334155"
        stroke="#94a3b8"
        strokeWidth="1.4"
      />

      {/* Extruded Strand */}
      <rect
        x="402"
        y="298"
        width="16"
        height="92"
        rx="6"
        fill="rgba(56, 189, 248, 0.45)"
        stroke="#38bdf8"
        strokeWidth="1.6"
      />

      {/* Piston Rod & Deadweight Mass */}
      <rect
        x="362"
        y="168"
        width="96"
        height="18"
        fill="#64748b"
        stroke="#e2e8f0"
        strokeWidth="1.5"
      />
      <rect
        x="398"
        y="112"
        width="24"
        height="56"
        fill="#475569"
        stroke="#cbd5e1"
        strokeWidth="1.5"
      />
      <rect
        x="346"
        y="80"
        width="128"
        height="32"
        rx="4"
        fill="rgba(251, 191, 36, 0.22)"
        stroke="#fbbf24"
        strokeWidth="2"
      />
      <text
        x="410"
        y="100"
        textAnchor="middle"
        fill="#fef3c7"
        fontSize="11"
        fontFamily="monospace"
        fontWeight="700"
      >
        TEST LOAD
      </text>

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol="m" x={200} y={356} tone="load" />
      <DimensionBadge {...props} symbol="t" x={620} y={356} tone="load" />
      <DimensionBadge {...props} symbol="rho" x={620} y={240} />
      {findVariable(standard, "T_test") && (
        <DimensionBadge {...props} symbol="T_test" x={200} y={220} tone="load" />
      )}
    </svg>
  );
}
