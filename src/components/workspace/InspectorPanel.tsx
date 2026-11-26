"use client";

import React, { useState } from "react";
import {
  Calculator,
  Gauge,
  RotateCcw,
  Ruler,
  Sparkles,
} from "lucide-react";
import type {
  StandardConfig,
  StandardVariable,
  UnitSystem,
} from "@/types/standard";
import type { EvaluatedCalculation } from "@/lib/mathEngine";
import {
  formatInputNumber,
  fromDisplayValue,
  getDisplayUnit,
} from "@/lib/mathEngine";

interface InspectorPanelProps {
  standard: StandardConfig;
  values: Record<string, number>;
  unitSystem: UnitSystem;
  activePresetName: string;
  calculations: EvaluatedCalculation[];
  highlightedSymbol: string | null;
  onHighlightSymbol: (symbol: string | null) => void;
  onSelectPreset: (presetName: string) => void;
  onResetDefaults: () => void;
  onChangeValue: (symbol: string, canonicalValue: number) => void;
}

interface VariableFieldRowProps {
  variable: StandardVariable;
  canonicalValue: number;
  unitSystem: UnitSystem;
  isHighlighted: boolean;
  onHighlightSymbol: (symbol: string | null) => void;
  onChangeValue: (symbol: string, canonicalValue: number) => void;
}

function VariableFieldRow({
  variable,
  canonicalValue,
  unitSystem,
  isHighlighted,
  onHighlightSymbol,
  onChangeValue,
}: VariableFieldRowProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState("");

  const displayUnit = getDisplayUnit(
    variable.defaultUnit,
    unitSystem,
    variable.unitFamily
  );

  const formattedExternal = formatInputNumber(
    canonicalValue,
    variable.defaultUnit,
    unitSystem,
    variable.unitFamily
  );

  const isOutOfBounds =
    (variable.min !== undefined && canonicalValue < variable.min) ||
    (variable.max !== undefined && canonicalValue > variable.max);

  return (
    <div
      onMouseEnter={() => onHighlightSymbol(variable.symbol)}
      onMouseLeave={() => {
        if (!isFocused) onHighlightSymbol(null);
      }}
      className={`rounded-lg border px-3 py-2 transition-colors ${
        isHighlighted
          ? "border-sky-500/60 bg-sky-500/10"
          : isOutOfBounds
            ? "border-amber-500/50 bg-amber-950/20"
            : "border-slate-800/80 bg-slate-950/60 hover:border-slate-700/80"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={`var-input-${variable.symbol}`}
          className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-200"
          title={variable.description}
        >
          <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
            {variable.symbol}
          </span>
          <span className="truncate">{variable.label}</span>
        </label>

        <div className="relative w-32 shrink-0">
          <input
            id={`var-input-${variable.symbol}`}
            type="number"
            step="any"
            value={isFocused ? draft : formattedExternal}
            onFocus={() => {
              setIsFocused(true);
              setDraft(formattedExternal);
              onHighlightSymbol(variable.symbol);
            }}
            onBlur={() => {
              setIsFocused(false);
              onHighlightSymbol(null);
            }}
            onChange={(e) => {
              const nextRaw = e.target.value;
              setDraft(nextRaw);
              const parsed = Number(nextRaw);
              if (nextRaw.trim() !== "" && Number.isFinite(parsed)) {
                const nextCanonical = fromDisplayValue(
                  parsed,
                  variable.defaultUnit,
                  unitSystem,
                  variable.unitFamily
                );
                onChangeValue(variable.symbol, nextCanonical);
              }
            }}
            className="w-full rounded-md border border-slate-800 bg-slate-900 py-1 pl-2.5 pr-11 text-right font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500/40"
          />
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-400">
            {displayUnit || "—"}
          </span>
        </div>
      </div>
    </div>
  );
}

export function InspectorPanel({
  standard,
  values,
  unitSystem,
  activePresetName,
  calculations,
  highlightedSymbol,
  onHighlightSymbol,
  onSelectPreset,
  onResetDefaults,
  onChangeValue,
}: InspectorPanelProps) {
  const geometryVars = standard.variables.filter((v) => v.group === "geometry");
  const loadTestVars = standard.variables.filter(
    (v) => v.group === "load_test"
  );

  return (
    <aside className="flex h-full w-96 shrink-0 flex-col border-l border-slate-800/90 bg-slate-900/75 backdrop-blur-sm">
      {/* Nominal Preset Selector Header */}
      <div className="border-b border-slate-800/90 p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Sparkles className="h-3.5 w-3.5 text-sky-400" />
            <span>Nominal Specimen / Case Preset</span>
          </div>
          <button
            type="button"
            onClick={onResetDefaults}
            title="Reset all inputs to default values"
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        <select
          aria-label="Nominal preset selector"
          value={activePresetName}
          onChange={(e) => {
            if (e.target.value !== "__custom__") {
              onSelectPreset(e.target.value);
            }
          }}
          className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500/40"
        >
          {standard.presets.map((preset) => (
            <option key={preset.name} value={preset.name}>
              {preset.name}
            </option>
          ))}
          {activePresetName === "__custom__" && (
            <option value="__custom__">Custom User Parameters</option>
          )}
        </select>
      </div>

      {/* Scrollable Inspector Body: Grouped Inputs + Live Output Cards */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
        {/* Group 1: Geometry */}
        {geometryVars.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Ruler className="h-3.5 w-3.5 text-sky-400" />
                <span>Geometry</span>
              </h2>
              <span className="font-mono text-[10px] text-slate-500">
                {geometryVars.length} params
              </span>
            </div>

            <div className="space-y-1.5">
              {geometryVars.map((variable) => (
                <VariableFieldRow
                  key={variable.symbol}
                  variable={variable}
                  canonicalValue={
                    values[variable.symbol] ?? variable.defaultValue
                  }
                  unitSystem={unitSystem}
                  isHighlighted={highlightedSymbol === variable.symbol}
                  onHighlightSymbol={onHighlightSymbol}
                  onChangeValue={onChangeValue}
                />
              ))}
            </div>
          </div>
        )}

        {/* Group 2: Test / Operating Conditions */}
        {loadTestVars.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Gauge className="h-3.5 w-3.5 text-amber-400" />
                <span>Test / Operating Conditions</span>
              </h2>
              <span className="font-mono text-[10px] text-slate-500">
                {loadTestVars.length} params
              </span>
            </div>

            <div className="space-y-1.5">
              {loadTestVars.map((variable) => (
                <VariableFieldRow
                  key={variable.symbol}
                  variable={variable}
                  canonicalValue={
                    values[variable.symbol] ?? variable.defaultValue
                  }
                  unitSystem={unitSystem}
                  isHighlighted={highlightedSymbol === variable.symbol}
                  onHighlightSymbol={onHighlightSymbol}
                  onChangeValue={onChangeValue}
                />
              ))}
            </div>
          </div>
        )}

        {/* Live Evaluated Output Cards */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              <Calculator className="h-3.5 w-3.5 text-emerald-400" />
              <span>Calculated Outputs</span>
            </h2>
            <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
              Live · {unitSystem}
            </span>
          </div>

          <div className="space-y-2">
            {calculations.map((calc) => (
              <div
                key={calc.symbol}
                className="rounded-xl border border-slate-800/90 bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900/90 p-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-slate-300">
                      {calc.label}
                    </span>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="rounded border border-slate-800 bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                        {calc.symbol} = {calc.formula}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono text-base font-bold tracking-tight text-emerald-300">
                      {calc.formattedValue}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {calc.displayUnit || "dimensionless"}
                    </div>
                  </div>
                </div>

                {calc.error && (
                  <p className="mt-2 text-[11px] text-rose-400">{calc.error}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
