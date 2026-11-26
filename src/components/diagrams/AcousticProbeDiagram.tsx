"use client";

import React from "react";
import {
  BlueprintDefs,
  BlueprintFrame,
  DimensionBadge,
  DimLine,
  findVariable,
  type DiagramProps,
} from "./diagramUtils";

export function AcousticProbeDiagram(props: DiagramProps) {
  const { standard, warnings, highlightedSymbol } = props;
  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  const isAcousticMode = Boolean(
    findVariable(standard, "Lp") && findVariable(standard, "r")
  );
  const isFourPointMode = Boolean(findVariable(standard, "s"));

  // Mode 1: ISO 3744 Hemispherical Sound Power Measurement Surface
  if (isAcousticMode) {
    const cx = 410;
    const baseY = 342;
    const hemiR = 190;

    return (
      <svg
        viewBox="0 0 820 460"
        className="h-auto w-full select-none rounded-lg bg-slate-950"
        role="img"
        aria-label={`${standard.code} hemispherical sound power measurement surface diagram`}
      >
        <BlueprintDefs />
        <BlueprintFrame
          standard={standard}
          subtitle="Hemispherical acoustic measurement surface (S = 2πr²) over reflecting ground plane"
        />

        {/* Reflecting Plane */}
        <rect
          x="120"
          y={baseY}
          width="580"
          height="24"
          fill="url(#cad-hatch)"
          stroke="#64748b"
          strokeWidth="1.6"
        />

        {/* Hemispherical Measurement Envelope */}
        <path
          d={`M ${cx - hemiR} ${baseY} A ${hemiR} ${hemiR} 0 0 1 ${cx + hemiR} ${baseY}`}
          fill="rgba(56, 189, 248, 0.08)"
          stroke={strokePrimary}
          strokeWidth="2"
          strokeDasharray="7 4"
        />

        {/* Acoustic Source Box at Origin */}
        <rect
          x={cx - 34}
          y={baseY - 46}
          width="68"
          height="46"
          rx="4"
          fill="url(#metal-fill)"
          stroke="#fbbf24"
          strokeWidth="2"
        />
        <text
          x={cx}
          y={baseY - 19}
          textAnchor="middle"
          fill="#fef3c7"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
        >
          SOURCE
        </text>

        {/* Microphone Array Nodes on Hemisphere */}
        {[30, 65, 115, 150].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const mx = cx + hemiR * Math.cos(rad);
          const my = baseY - hemiR * Math.sin(rad);
          return (
            <circle
              key={deg}
              cx={mx}
              cy={my}
              r="6"
              fill="#0f172a"
              stroke="#34d399"
              strokeWidth="2"
            />
          );
        })}

        {/* Radius Line r */}
        <DimLine
          x1={cx}
          y1={baseY - 4}
          x2={cx + hemiR * Math.cos(Math.PI / 4)}
          y2={baseY - hemiR * Math.sin(Math.PI / 4)}
          active={highlightedSymbol === "r"}
        />

        <DimensionBadge {...props} symbol="r" x={545} y={248} />
        <DimensionBadge {...props} symbol="Lp" x={235} y={136} tone="load" />
        {findVariable(standard, "K1") && (
          <DimensionBadge {...props} symbol="K1" x={195} y={398} tone="load" />
        )}
        {findVariable(standard, "K2") && (
          <DimensionBadge {...props} symbol="K2" x={625} y={398} tone="load" />
        )}
      </svg>
    );
  }

  // Mode 2: ASTM F390 Collinear 4-Point Electrical Probe
  if (isFourPointMode) {
    const waferY = 278;
    const probes = [260, 360, 460, 560];
    const probeLabels = ["I+", "V+", "V−", "I−"];

    return (
      <svg
        viewBox="0 0 820 460"
        className="h-auto w-full select-none rounded-lg bg-slate-950"
        role="img"
        aria-label={`${standard.code} collinear 4-point electrical probe diagram`}
      >
        <BlueprintDefs />
        <BlueprintFrame
          standard={standard}
          subtitle="Collinear 4-point probe array with outer current injection (I) and inner voltage sensing (V)"
        />

        {/* Thin Film / Wafer Specimen */}
        <rect
          x="150"
          y={waferY}
          width="520"
          height="54"
          rx="4"
          fill="url(#cad-hatch)"
          stroke={strokePrimary}
          strokeWidth="2"
        />

        {/* 4 Collinear Probe Needles */}
        {probes.map((px, idx) => (
          <g key={px}>
            <line
              x1={px}
              y1="158"
              x2={px}
              y2={waferY}
              stroke={idx === 0 || idx === 3 ? "#fbbf24" : "#38bdf8"}
              strokeWidth="2.4"
            />
            <circle
              cx={px}
              cy={waferY}
              r="3.5"
              fill={idx === 0 || idx === 3 ? "#fbbf24" : "#38bdf8"}
            />
            <text
              x={px}
              y="148"
              textAnchor="middle"
              fill={idx === 0 || idx === 3 ? "#fde68a" : "#bae6fd"}
              fontSize="11"
              fontFamily="monospace"
              fontWeight="700"
            >
              {probeLabels[idx]}
            </text>
          </g>
        ))}

        {/* Current Source & Voltmeter Loops */}
        <path
          d="M 260 132 L 260 100 L 560 100 L 560 132"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="1.6"
        />
        <path
          d="M 360 132 L 360 120 L 460 120 L 460 132"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="1.6"
        />

        {/* Probe Spacing s & Specimen Thickness t */}
        <DimLine
          x1="262"
          y1="232"
          x2="358"
          y2="232"
          active={highlightedSymbol === "s"}
        />
        <DimLine
          x1="692"
          y1={waferY}
          x2="692"
          y2={waferY + 54}
          active={highlightedSymbol === "t"}
        />

        <DimensionBadge {...props} symbol="I" x={410} y={88} tone="load" />
        <DimensionBadge {...props} symbol="V" x={410} y={196} tone="load" />
        <DimensionBadge {...props} symbol="s" x={310} y={372} />
        <DimensionBadge {...props} symbol="t" x={734} y={305} />
      </svg>
    );
  }

  // Mode 3: ASTM D257 Guarded Electrode Resistivity Cell (V, I, t, A, P, g)
  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} guarded electrode DC resistivity test cell`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle="Guarded 3-electrode DC volume & surface resistivity test cell"
      />

      {/* Top Guarded & Guard Ring Electrodes */}
      <rect
        x="185"
        y="162"
        width="68"
        height="26"
        fill="rgba(148, 163, 184, 0.25)"
        stroke="#94a3b8"
        strokeWidth="1.6"
      />
      <rect
        x="275"
        y="162"
        width="270"
        height="26"
        fill="rgba(251, 191, 36, 0.22)"
        stroke="#fbbf24"
        strokeWidth="2"
      />
      <rect
        x="567"
        y="162"
        width="68"
        height="26"
        fill="rgba(148, 163, 184, 0.25)"
        stroke="#94a3b8"
        strokeWidth="1.6"
      />
      <text
        x="410"
        y="179"
        textAnchor="middle"
        fill="#fef3c7"
        fontSize="10.5"
        fontFamily="monospace"
        fontWeight="700"
      >
        GUARDED ELECTRODE (Area A, Perim P)
      </text>

      {/* Insulating Specimen Slab */}
      <rect
        x="170"
        y="192"
        width="480"
        height="78"
        fill="url(#cad-hatch)"
        stroke={strokePrimary}
        strokeWidth="2"
      />

      {/* Bottom High-Voltage Electrode */}
      <rect
        x="185"
        y="274"
        width="450"
        height="26"
        fill="rgba(56, 189, 248, 0.22)"
        stroke="#38bdf8"
        strokeWidth="2"
      />
      <text
        x="410"
        y="291"
        textAnchor="middle"
        fill="#bae6fd"
        fontSize="10.5"
        fontFamily="monospace"
        fontWeight="700"
      >
        UNGUARDED ELECTRODE (DC VOLTAGE V)
      </text>

      {/* Thickness Dimension t & Gap g */}
      <DimLine
        x1="676"
        y1="192"
        x2="676"
        y2="270"
        active={highlightedSymbol === "t"}
      />
      <DimLine
        x1="253"
        y1="146"
        x2="275"
        y2="146"
        active={highlightedSymbol === "g"}
      />

      <DimensionBadge {...props} symbol="V" x={235} y={102} tone="load" />
      <DimensionBadge {...props} symbol="I" x={585} y={102} tone="load" />
      <DimensionBadge {...props} symbol="t" x={728} y={230} />
      <DimensionBadge {...props} symbol="A" x={215} y={356} />
      <DimensionBadge {...props} symbol="P" x={410} y={356} />
      <DimensionBadge {...props} symbol="g" x={605} y={356} />
    </svg>
  );
}
