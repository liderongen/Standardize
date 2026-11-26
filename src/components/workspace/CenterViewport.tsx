"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  RotateCcw,
  Sliders,
  X,
} from "lucide-react";
import type {
  StandardConfig,
  StandardVariable,
  UnitSystem,
} from "@/types/standard";
import {
  formatInputNumber,
  fromDisplayValue,
  getDisplayUnit,
  toDisplayValue,
} from "@/lib/mathEngine";

interface CenterViewportProps {
  standard: StandardConfig;
  values: Record<string, number>;
  unitSystem: UnitSystem;
  warnings: string[];
  highlightedSymbol: string | null;
  onHighlightSymbol: (symbol: string | null) => void;
  onChangeValue: (symbol: string, canonicalValue: number) => void;
}

interface ActivePopoverState {
  symbol: string;
  x: number;
  y: number;
}

export function CenterViewport({
  standard,
  values,
  unitSystem,
  warnings,
  highlightedSymbol,
  onHighlightSymbol,
  onChangeValue,
}: CenterViewportProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [popover, setPopover] = useState<ActivePopoverState | null>(null);
  const [draftValue, setDraftValue] = useState<string>("");

  // Close popover when switching standards
  useEffect(() => {
    setPopover(null);
  }, [standard.id]);

  const activeVariable: StandardVariable | undefined = popover
    ? standard.variables.find((v) => v.symbol === popover.symbol)
    : undefined;

  // Keep popover draft synced when unit system changes or popover opens
  useEffect(() => {
    if (!activeVariable) return;
    const currentCanonical =
      values[activeVariable.symbol] ?? activeVariable.defaultValue;
    setDraftValue(
      formatInputNumber(
        currentCanonical,
        activeVariable.defaultUnit,
        unitSystem,
        activeVariable.unitFamily
      )
    );
  }, [activeVariable, unitSystem]); // intentionally not depending on `values` to avoid overwriting mid-keystroke

  // Auto-focus inline numeric editor when opened
  useEffect(() => {
    if (popover && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [popover]);

  // Dismiss popover on Escape or outside click
  useEffect(() => {
    if (!popover) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPopover(null);
        onHighlightSymbol(null);
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setPopover(null);
        onHighlightSymbol(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [popover, onHighlightSymbol]);

  const handleOpenBadgePopover = (
    variable: StandardVariable,
    event: React.MouseEvent<SVGGElement>
  ) => {
    event.stopPropagation();
    const containerRect = viewportRef.current?.getBoundingClientRect();
    const badgeRect = event.currentTarget.getBoundingClientRect();

    let nextX = 240;
    let nextY = 140;

    if (containerRect) {
      const rawX = badgeRect.left - containerRect.left + badgeRect.width / 2;
      const rawY = badgeRect.bottom - containerRect.top + 10;
      const maxX = Math.max(160, containerRect.width - 160);
      const maxY = Math.max(120, containerRect.height - 210);
      nextX = Math.min(Math.max(160, rawX), maxX);
      nextY = Math.min(Math.max(60, rawY), maxY);
    }

    const currentCanonical = values[variable.symbol] ?? variable.defaultValue;
    setDraftValue(
      formatInputNumber(
        currentCanonical,
        variable.defaultUnit,
        unitSystem,
        variable.unitFamily
      )
    );
    setPopover({
      symbol: variable.symbol,
      x: nextX,
      y: nextY,
    });
    onHighlightSymbol(variable.symbol);
  };

  const handleDraftChange = (rawText: string) => {
    setDraftValue(rawText);
    if (!activeVariable) return;
    const parsed = Number(rawText);
    if (rawText.trim() !== "" && Number.isFinite(parsed)) {
      const canonical = fromDisplayValue(
        parsed,
        activeVariable.defaultUnit,
        unitSystem,
        activeVariable.unitFamily
      );
      onChangeValue(activeVariable.symbol, canonical);
    }
  };

  const handleResetVariable = () => {
    if (!activeVariable) return;
    onChangeValue(activeVariable.symbol, activeVariable.defaultValue);
    setDraftValue(
      formatInputNumber(
        activeVariable.defaultValue,
        activeVariable.defaultUnit,
        unitSystem,
        activeVariable.unitFamily
      )
    );
  };

  const geometryVars = standard.variables.filter((v) => v.group === "geometry");
  const loadVars = standard.variables.filter((v) => v.group === "load_test");

  // Compute proportional schematic geometry for the Stage 1 interactive blueprint preview
  const rawOverallL = values.l3 ?? values.L ?? 170;
  const rawParallelL = values.l1 ?? rawOverallL * 0.48;
  const rawGaugeL = values.L0 ?? rawParallelL * 0.62;
  const rawGripW = values.b2 ?? 20;
  const rawNarrowW = values.b1 ?? 10;

  const clampedParallelRatio = Math.min(
    0.72,
    Math.max(0.22, rawParallelL / Math.max(1, rawOverallL))
  );
  const clampedGaugeRatio = Math.min(
    clampedParallelRatio - 0.05,
    Math.max(0.12, rawGaugeL / Math.max(1, rawOverallL))
  );
  const clampedNarrowRatio = Math.min(
    0.95,
    Math.max(0.25, rawNarrowW / Math.max(1, rawGripW))
  );

  const totalDrawWidth = 480;
  const centerX = 410;
  const centerY = 235;
  const halfTotal = totalDrawWidth / 2;
  const halfParallel = (totalDrawWidth * clampedParallelRatio) / 2;
  const halfGauge = (totalDrawWidth * clampedGaugeRatio) / 2;
  const halfOuterH = 54;
  const halfInnerH = Math.round(halfOuterH * clampedNarrowRatio);
  const shoulderSpan = Math.min(46, Math.max(18, (halfTotal - halfParallel) * 0.45));

  const specimenPath = [
    `M ${centerX - halfTotal} ${centerY - halfOuterH}`,
    `L ${centerX - halfParallel - shoulderSpan} ${centerY - halfOuterH}`,
    `Q ${centerX - halfParallel - shoulderSpan * 0.35} ${centerY - halfInnerH}, ${centerX - halfParallel} ${centerY - halfInnerH}`,
    `L ${centerX + halfParallel} ${centerY - halfInnerH}`,
    `Q ${centerX + halfParallel + shoulderSpan * 0.35} ${centerY - halfInnerH}, ${centerX + halfParallel + shoulderSpan} ${centerY - halfOuterH}`,
    `L ${centerX + halfTotal} ${centerY - halfOuterH}`,
    `L ${centerX + halfTotal} ${centerY + halfOuterH}`,
    `L ${centerX + halfParallel + shoulderSpan} ${centerY + halfOuterH}`,
    `Q ${centerX + halfParallel + shoulderSpan * 0.35} ${centerY + halfInnerH}, ${centerX + halfParallel} ${centerY + halfInnerH}`,
    `L ${centerX - halfParallel} ${centerY + halfInnerH}`,
    `Q ${centerX - halfParallel - shoulderSpan * 0.35} ${centerY + halfInnerH}, ${centerX - halfParallel - shoulderSpan} ${centerY + halfOuterH}`,
    `L ${centerX - halfTotal} ${centerY + halfOuterH}`,
    "Z",
  ].join(" ");

  return (
    <section
      ref={viewportRef}
      className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-slate-950"
    >
      {/* Viewport Subheader Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-900/40 px-4 py-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Cpu className="h-3.5 w-3.5 text-sky-400" />
          <span>Parametric Schematic Viewport</span>
          <span className="rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            template: {standard.template}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {warnings.length === 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              Constraints Satisfied
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
              <AlertTriangle className="h-3 w-3" />
              {warnings.length} Constraint {warnings.length === 1 ? "Warning" : "Warnings"}
            </span>
          )}
        </div>
      </div>

      {/* Live Constraint Warning Banner */}
      {warnings.length > 0 && (
        <div
          role="alert"
          className="z-10 border-b border-amber-500/35 bg-amber-950/60 px-4 py-2.5 backdrop-blur-sm"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-amber-200">
                Geometric or Operating Constraint Violation
              </p>
              <ul className="list-disc space-y-0.5 pl-4 text-xs text-amber-100/90">
                {warnings.map((warning, idx) => (
                  <li key={idx}>{warning}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Placeholder SVG Canvas */}
      <div className="relative flex flex-1 items-center justify-center overflow-auto p-5">
        <div className="relative w-full max-w-4xl rounded-xl border border-slate-800/90 bg-slate-900/50 p-3 shadow-2xl">
          <svg
            viewBox="0 0 820 460"
            className="h-auto w-full select-none rounded-lg bg-slate-950"
            role="img"
            aria-label={`${standard.code} interactive schematic diagram`}
          >
            <defs>
              <pattern
                id="blueprint-minor-grid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="rgba(51, 65, 85, 0.28)"
                  strokeWidth="0.75"
                />
              </pattern>
              <pattern
                id="blueprint-major-grid"
                width="100"
                height="100"
                patternUnits="userSpaceOnUse"
              >
                <rect width="100" height="100" fill="url(#blueprint-minor-grid)" />
                <path
                  d="M 100 0 L 0 0 0 100"
                  fill="none"
                  stroke="rgba(71, 85, 105, 0.45)"
                  strokeWidth="1"
                />
              </pattern>
              <linearGradient
                id="specimen-fill"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(56, 189, 248, 0.22)" />
                <stop offset="50%" stopColor="rgba(14, 165, 233, 0.1)" />
                <stop offset="100%" stopColor="rgba(56, 189, 248, 0.24)" />
              </linearGradient>
              <marker
                id="force-arrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 8 5 L 0 9 z" fill="#fbbf24" />
              </marker>
            </defs>

            {/* Technical Blueprint Grid Background */}
            <rect width="820" height="460" fill="url(#blueprint-major-grid)" />
            <rect
              x="12"
              y="12"
              width="796"
              height="436"
              rx="8"
              fill="none"
              stroke="rgba(71, 85, 105, 0.65)"
              strokeWidth="1.2"
            />

            {/* Top Blueprint Title Block Strip */}
            <g transform="translate(26, 30)">
              <text
                x="0"
                y="0"
                fill="#e2e8f0"
                fontSize="13"
                fontWeight="700"
                fontFamily="monospace"
              >
                {standard.code} · {standard.template.toUpperCase()}
              </text>
              <text x="0" y="16" fill="#94a3b8" fontSize="11">
                Click any dimension pill badge below to open the inline numeric editor
              </text>
            </g>

            {/* Axial Centerline */}
            <line
              x1="75"
              y1={centerY}
              x2="745"
              y2={centerY}
              stroke="rgba(148, 163, 184, 0.35)"
              strokeWidth="1"
              strokeDasharray="8 5 2 5"
            />

            {/* Parametric Specimen / Schematic Silhouette */}
            <path
              d={specimenPath}
              fill="url(#specimen-fill)"
              stroke={warnings.length > 0 ? "#f59e0b" : "#38bdf8"}
              strokeWidth="2"
            />

            {/* Gauge Length Reference Marks */}
            <line
              x1={centerX - halfGauge}
              y1={centerY - halfInnerH - 16}
              x2={centerX - halfGauge}
              y2={centerY + halfInnerH + 16}
              stroke="#34d399"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <line
              x1={centerX + halfGauge}
              y1={centerY - halfInnerH - 16}
              x2={centerX + halfGauge}
              y2={centerY + halfInnerH + 16}
              stroke="#34d399"
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />

            {/* Axial Force Vectors */}
            <line
              x1={centerX - halfTotal - 10}
              y1={centerY}
              x2={centerX - halfTotal - 56}
              y2={centerY}
              stroke="#fbbf24"
              strokeWidth="2.2"
              markerEnd="url(#force-arrow)"
            />
            <line
              x1={centerX + halfTotal + 10}
              y1={centerY}
              x2={centerX + halfTotal + 56}
              y2={centerY}
              stroke="#fbbf24"
              strokeWidth="2.2"
              markerEnd="url(#force-arrow)"
            />

            {/* Interactive Geometry Dimension Pill Badges (Top & Bottom Rails) */}
            {geometryVars.map((variable, idx) => {
              const count = geometryVars.length;
              const spacing = Math.min(126, 680 / Math.max(1, count));
              const startX =
                410 - ((count - 1) * spacing) / 2;
              const pillCenterX = startX + idx * spacing;
              const pillCenterY = idx % 2 === 0 ? 112 : 352;
              const isSelected =
                popover?.symbol === variable.symbol ||
                highlightedSymbol === variable.symbol;

              const canonicalVal =
                values[variable.symbol] ?? variable.defaultValue;
              const displayUnit = getDisplayUnit(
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
              const labelText = `${variable.symbol}: ${formatted} ${displayUnit}`;
              const pillWidth = Math.max(96, labelText.length * 7.2 + 20);

              return (
                <g key={variable.symbol}>
                  {/* Subtle leader line toward specimen */}
                  <line
                    x1={pillCenterX}
                    y1={idx % 2 === 0 ? pillCenterY + 15 : pillCenterY - 15}
                    x2={pillCenterX}
                    y2={
                      idx % 2 === 0
                        ? centerY - halfInnerH - 6
                        : centerY + halfInnerH + 6
                    }
                    stroke={
                      isSelected
                        ? "rgba(56, 189, 248, 0.8)"
                        : "rgba(100, 116, 139, 0.35)"
                    }
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* Clickable Dimension Pill Badge */}
                  <g
                    transform={`translate(${pillCenterX - pillWidth / 2}, ${
                      pillCenterY - 14
                    })`}
                    onClick={(e) => handleOpenBadgePopover(variable, e)}
                    onMouseEnter={() => onHighlightSymbol(variable.symbol)}
                    onMouseLeave={() => {
                      if (!popover) onHighlightSymbol(null);
                    }}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Edit ${variable.label} (${variable.symbol})`}
                  >
                    <rect
                      width={pillWidth}
                      height="28"
                      rx="14"
                      fill={isSelected ? "#0284c7" : "#0f172a"}
                      stroke={isSelected ? "#7dd3fc" : "#38bdf8"}
                      strokeWidth={isSelected ? "2" : "1.25"}
                    />
                    <text
                      x={pillWidth / 2}
                      y="18"
                      textAnchor="middle"
                      fill={isSelected ? "#ffffff" : "#e0f2fe"}
                      fontSize="11.5"
                      fontFamily="monospace"
                      fontWeight="600"
                    >
                      {labelText}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Interactive Load / Operating Condition Pill Badges (Bottom Dock) */}
            {loadVars.map((variable, idx) => {
              const count = loadVars.length;
              const spacing = 175;
              const startX = 410 - ((count - 1) * spacing) / 2;
              const pillCenterX = startX + idx * spacing;
              const pillCenterY = 414;
              const isSelected =
                popover?.symbol === variable.symbol ||
                highlightedSymbol === variable.symbol;

              const canonicalVal =
                values[variable.symbol] ?? variable.defaultValue;
              const displayUnit = getDisplayUnit(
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
              const labelText = `${variable.symbol}: ${formatted} ${displayUnit}`;
              const pillWidth = Math.max(116, labelText.length * 7.2 + 22);

              return (
                <g
                  key={variable.symbol}
                  transform={`translate(${pillCenterX - pillWidth / 2}, ${
                    pillCenterY - 13
                  })`}
                  onClick={(e) => handleOpenBadgePopover(variable, e)}
                  onMouseEnter={() => onHighlightSymbol(variable.symbol)}
                  onMouseLeave={() => {
                    if (!popover) onHighlightSymbol(null);
                  }}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Edit ${variable.label} (${variable.symbol})`}
                >
                  <rect
                    width={pillWidth}
                    height="26"
                    rx="13"
                    fill={isSelected ? "#b45309" : "#1c1917"}
                    stroke={isSelected ? "#fde68a" : "#f59e0b"}
                    strokeWidth={isSelected ? "2" : "1.2"}
                  />
                  <text
                    x={pillWidth / 2}
                    y="17"
                    textAnchor="middle"
                    fill={isSelected ? "#ffffff" : "#fef3c7"}
                    fontSize="11"
                    fontFamily="monospace"
                    fontWeight="600"
                  >
                    {labelText}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Floating Inline Numeric Editor Popover */}
        {popover && activeVariable && (
          <div
            ref={popoverRef}
            style={{
              left: `${popover.x}px`,
              top: `${popover.y}px`,
            }}
            className="absolute z-30 w-72 -translate-x-1/2 rounded-xl border border-sky-500/50 bg-slate-900/95 p-3.5 shadow-2xl ring-1 ring-sky-400/20 backdrop-blur-md"
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-xs font-bold text-sky-300">
                    {activeVariable.symbol}
                  </span>
                  <span className="truncate text-xs font-semibold text-slate-100">
                    {activeVariable.label}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-400">
                  {activeVariable.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPopover(null);
                  onHighlightSymbol(null);
                }}
                aria-label="Close inline editor"
                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  type="number"
                  step="any"
                  value={draftValue}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setPopover(null);
                      onHighlightSymbol(null);
                    }
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-3 pr-14 font-mono text-sm text-white focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
                />
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400">
                  {getDisplayUnit(
                    activeVariable.defaultUnit,
                    unitSystem,
                    activeVariable.unitFamily
                  )}
                </span>
              </div>

              <button
                type="button"
                onClick={handleResetVariable}
                title="Reset parameter to nominal default"
                className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800/90 p-2 text-slate-300 hover:border-slate-600 hover:bg-slate-700 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            {(activeVariable.min !== undefined ||
              activeVariable.max !== undefined) && (
              <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Sliders className="h-3 w-3 text-slate-500" />
                  Range:
                </span>
                <span>
                  {activeVariable.min !== undefined
                    ? Number(
                        toDisplayValue(
                          activeVariable.min,
                          activeVariable.defaultUnit,
                          unitSystem,
                          activeVariable.unitFamily
                        ).toFixed(3)
                      )
                    : "—"}
                  {" – "}
                  {activeVariable.max !== undefined
                    ? Number(
                        toDisplayValue(
                          activeVariable.max,
                          activeVariable.defaultUnit,
                          unitSystem,
                          activeVariable.unitFamily
                        ).toFixed(3)
                      )
                    : "—"}{" "}
                  {getDisplayUnit(
                    activeVariable.defaultUnit,
                    unitSystem,
                    activeVariable.unitFamily
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
