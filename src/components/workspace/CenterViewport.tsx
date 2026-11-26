"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
import { DiagramRenderer } from "@/components/diagrams/DiagramRenderer";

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

  // Keep popover draft synced when unit system changes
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
  }, [activeVariable, unitSystem]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const handleSelectVariable = useCallback(
    (symbol: string, event: React.MouseEvent<SVGGElement>) => {
      event.stopPropagation();
      const variable = standard.variables.find((v) => v.symbol === symbol);
      if (!variable) return;

      const containerRect = viewportRef.current?.getBoundingClientRect();
      const badgeRect = event.currentTarget.getBoundingClientRect();

      let nextX = 280;
      let nextY = 160;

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
    },
    [standard.variables, values, unitSystem, onHighlightSymbol]
  );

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

  return (
    <section
      ref={viewportRef}
      className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-slate-950"
    >
      {/* Viewport Subheader Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-900/40 px-4 py-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Cpu className="h-3.5 w-3.5 text-sky-400" />
          <span>Parametric Technical Schematic</span>
          <span className="rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            {standard.template}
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
              {warnings.length} Constraint{" "}
              {warnings.length === 1 ? "Warning" : "Warnings"}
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

      {/* Active Parametric SVG Diagram Canvas */}
      <div className="relative flex flex-1 items-center justify-center overflow-auto p-5">
        <div className="relative w-full max-w-4xl rounded-xl border border-slate-800/90 bg-slate-900/50 p-3 shadow-2xl">
          <DiagramRenderer
            standard={standard}
            values={values}
            unitSystem={unitSystem}
            warnings={warnings}
            highlightedSymbol={highlightedSymbol}
            onHighlightSymbol={onHighlightSymbol}
            onSelectVariable={handleSelectVariable}
          />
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
