"use client";

import React from "react";
import type {
  StandardConfig,
  StandardVariable,
  UnitSystem,
} from "@/types/standard";
import { formatInputNumber, getDisplayUnit } from "@/lib/mathEngine";

export interface DiagramProps {
  standard: StandardConfig;
  values: Record<string, number>;
  unitSystem: UnitSystem;
  warnings: string[];
  highlightedSymbol: string | null;
  onHighlightSymbol: (symbol: string | null) => void;
  onSelectVariable: (
    symbol: string,
    event: React.MouseEvent<SVGGElement>
  ) => void;
}

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function findVariable(
  standard: StandardConfig,
  symbol: string
): StandardVariable | undefined {
  return standard.variables.find((v) => v.symbol === symbol);
}

export function getVarNumber(
  values: Record<string, number>,
  standard: StandardConfig,
  symbols: string[],
  fallback: number
): number {
  for (const sym of symbols) {
    const val = values[sym];
    if (typeof val === "number" && Number.isFinite(val)) {
      return val;
    }
    const def = standard.variables.find((v) => v.symbol === sym);
    if (def && Number.isFinite(def.defaultValue)) {
      return def.defaultValue;
    }
  }
  return fallback;
}

export function BlueprintDefs() {
  return (
    <defs>
      <pattern
        id="cad-minor-grid"
        width="20"
        height="20"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M 20 0 L 0 0 0 20"
          fill="none"
          stroke="rgba(51, 65, 85, 0.25)"
          strokeWidth="0.7"
        />
      </pattern>
      <pattern
        id="cad-major-grid"
        width="100"
        height="100"
        patternUnits="userSpaceOnUse"
      >
        <rect width="100" height="100" fill="url(#cad-minor-grid)" />
        <path
          d="M 100 0 L 0 0 0 100"
          fill="none"
          stroke="rgba(71, 85, 105, 0.4)"
          strokeWidth="1"
        />
      </pattern>
      <pattern
        id="cad-hatch"
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="8"
          stroke="rgba(148, 163, 184, 0.35)"
          strokeWidth="1.2"
        />
      </pattern>
      <pattern
        id="cad-hatch-amber"
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-45)"
      >
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="8"
          stroke="rgba(251, 191, 36, 0.35)"
          strokeWidth="1.2"
        />
      </pattern>
      <linearGradient id="metal-fill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="rgba(56, 189, 248, 0.22)" />
        <stop offset="50%" stopColor="rgba(14, 165, 233, 0.08)" />
        <stop offset="100%" stopColor="rgba(56, 189, 248, 0.24)" />
      </linearGradient>
      <linearGradient id="liquid-fill" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="rgba(14, 165, 233, 0.28)" />
        <stop offset="100%" stopColor="rgba(3, 105, 161, 0.45)" />
      </linearGradient>
      <marker
        id="dim-arrow-end"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto"
      >
        <path d="M 0 2 L 8 5 L 0 8 z" fill="#94a3b8" />
      </marker>
      <marker
        id="dim-arrow-start"
        viewBox="0 0 10 10"
        refX="2"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto"
      >
        <path d="M 10 2 L 2 5 L 10 8 z" fill="#94a3b8" />
      </marker>
      <marker
        id="load-arrow-amber"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#fbbf24" />
      </marker>
      <marker
        id="load-arrow-sky"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#38bdf8" />
      </marker>
    </defs>
  );
}

interface BlueprintFrameProps {
  standard: StandardConfig;
  subtitle?: string;
}

export function BlueprintFrame({ standard, subtitle }: BlueprintFrameProps) {
  return (
    <>
      <rect width="820" height="460" fill="url(#cad-major-grid)" />
      <rect
        x="10"
        y="10"
        width="800"
        height="440"
        rx="8"
        fill="none"
        stroke="rgba(71, 85, 105, 0.7)"
        strokeWidth="1.2"
      />
      <g transform="translate(24, 30)">
        <text
          x="0"
          y="0"
          fill="#e2e8f0"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="monospace"
        >
          {standard.code} · {standard.subcategory.toUpperCase()}
        </text>
        <text x="0" y="15" fill="#94a3b8" fontSize="10.5">
          {subtitle ?? "Click any dimension pill badge to edit parameter inline"}
        </text>
      </g>
    </>
  );
}

interface DimensionBadgeProps {
  symbol: string;
  x: number;
  y: number;
  standard: StandardConfig;
  values: Record<string, number>;
  unitSystem: UnitSystem;
  highlightedSymbol: string | null;
  onHighlightSymbol: (symbol: string | null) => void;
  onSelectVariable: (
    symbol: string,
    event: React.MouseEvent<SVGGElement>
  ) => void;
  tone?: "geometry" | "load";
}

export function DimensionBadge({
  symbol,
  x,
  y,
  standard,
  values,
  unitSystem,
  highlightedSymbol,
  onHighlightSymbol,
  onSelectVariable,
  tone,
}: DimensionBadgeProps) {
  const variable = findVariable(standard, symbol);
  if (!variable) return null;

  const effectiveTone =
    tone ?? (variable.group === "load_test" ? "load" : "geometry");
  const isActive = highlightedSymbol === variable.symbol;
  const canonicalVal = values[variable.symbol] ?? variable.defaultValue;
  const unit = getDisplayUnit(
    variable.defaultUnit,
    unitSystem,
    variable.unitFamily
  );
  const formatted = formatInputNumber(
    canonicalVal,
    variable.defaultUnit,
    unitSystem,
    variable.unitFamily
  );
  const text = unit ? `${variable.symbol}: ${formatted} ${unit}` : `${variable.symbol}: ${formatted}`;
  const width = Math.max(82, text.length * 6.9 + 18);
  const height = 24;

  const clampedX = clamp(x, width / 2 + 16, 820 - width / 2 - 16);
  const clampedY = clamp(y, height / 2 + 16, 460 - height / 2 - 16);

  const fill =
    effectiveTone === "load"
      ? isActive
        ? "#d97706"
        : "#1c1917"
      : isActive
        ? "#0284c7"
        : "#0f172a";
  const stroke =
    effectiveTone === "load"
      ? isActive
        ? "#fde68a"
        : "#f59e0b"
      : isActive
        ? "#7dd3fc"
        : "#38bdf8";
  const textColor =
    effectiveTone === "load"
      ? isActive
        ? "#ffffff"
        : "#fef3c7"
      : isActive
        ? "#ffffff"
        : "#e0f2fe";

  return (
    <g
      transform={`translate(${clampedX - width / 2}, ${clampedY - height / 2})`}
      onClick={(e) => onSelectVariable(variable.symbol, e)}
      onMouseEnter={() => onHighlightSymbol(variable.symbol)}
      onMouseLeave={() => onHighlightSymbol(null)}
      className="cursor-pointer"
      role="button"
      tabIndex={0}
      aria-label={`Edit ${variable.label} (${variable.symbol})`}
    >
      <rect
        width={width}
        height={height}
        rx="12"
        fill={fill}
        stroke={stroke}
        strokeWidth={isActive ? "2" : "1.2"}
      />
      <text
        x={width / 2}
        y="15.5"
        textAnchor="middle"
        fill={textColor}
        fontSize="11"
        fontFamily="monospace"
        fontWeight="600"
      >
        {text}
      </text>
    </g>
  );
}

interface DimLineProps {
  x1: number | string;
  y1: number | string;
  x2: number | string;
  y2: number | string;
  active?: boolean;
}

export function DimLine({ x1, y1, x2, y2, active }: DimLineProps) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={active ? "#38bdf8" : "#94a3b8"}
      strokeWidth={active ? "1.6" : "1"}
      markerStart="url(#dim-arrow-start)"
      markerEnd="url(#dim-arrow-end)"
    />
  );
}
