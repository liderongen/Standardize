"use client";

import React, { useCallback, useMemo, useState } from "react";
import type { StandardConfig, UnitSystem } from "@/types/standard";
import { evaluateStandard } from "@/lib/mathEngine";
import { CatalogSidebar } from "./CatalogSidebar";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { CenterViewport } from "./CenterViewport";
import { InspectorPanel } from "./InspectorPanel";
import { WorkspaceFooter } from "./WorkspaceFooter";

interface WorkspaceShellProps {
  standards: StandardConfig[];
}

function buildInitialValues(standard: StandardConfig): Record<string, number> {
  const base: Record<string, number> = {};
  for (const variable of standard.variables) {
    base[variable.symbol] = variable.defaultValue;
  }
  if (standard.presets.length > 0) {
    return {
      ...base,
      ...standard.presets[0].values,
    };
  }
  return base;
}

export function WorkspaceShell({ standards }: WorkspaceShellProps) {
  const initialStandard = standards[0];

  const [activeStandardId, setActiveStandardId] = useState<string>(
    initialStandard.id
  );
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("SI");
  const [values, setValues] = useState<Record<string, number>>(() =>
    buildInitialValues(initialStandard)
  );
  const [activePresetName, setActivePresetName] = useState<string>(
    initialStandard.presets[0]?.name ?? "__custom__"
  );
  const [highlightedSymbol, setHighlightedSymbol] = useState<string | null>(
    null
  );

  const activeStandard = useMemo(
    () =>
      standards.find((std) => std.id === activeStandardId) ?? initialStandard,
    [standards, activeStandardId, initialStandard]
  );

  const handleSelectStandard = useCallback(
    (nextId: string) => {
      const target = standards.find((s) => s.id === nextId);
      if (!target) return;
      setActiveStandardId(target.id);
      setValues(buildInitialValues(target));
      setActivePresetName(target.presets[0]?.name ?? "__custom__");
      setHighlightedSymbol(null);
    },
    [standards]
  );

  const handleSelectPreset = useCallback(
    (presetName: string) => {
      const preset = activeStandard.presets.find((p) => p.name === presetName);
      if (!preset) return;
      const base: Record<string, number> = {};
      for (const variable of activeStandard.variables) {
        base[variable.symbol] = variable.defaultValue;
      }
      setValues({
        ...base,
        ...preset.values,
      });
      setActivePresetName(preset.name);
    },
    [activeStandard]
  );

  const handleResetDefaults = useCallback(() => {
    setValues(buildInitialValues(activeStandard));
    setActivePresetName(activeStandard.presets[0]?.name ?? "__custom__");
  }, [activeStandard]);

  const handleChangeValue = useCallback(
    (symbol: string, canonicalValue: number) => {
      setValues((prev) => ({
        ...prev,
        [symbol]: canonicalValue,
      }));
      setActivePresetName("__custom__");
    },
    []
  );

  const evaluation = useMemo(
    () => evaluateStandard(activeStandard, values, unitSystem),
    [activeStandard, values, unitSystem]
  );

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      {/* Top Header */}
      <WorkspaceHeader
        standard={activeStandard}
        allStandards={standards}
        unitSystem={unitSystem}
        onSelectStandard={handleSelectStandard}
        onToggleUnitSystem={setUnitSystem}
      />

      {/* 3-Pane Main Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <CatalogSidebar
          standards={standards}
          activeStandardId={activeStandard.id}
          onSelectStandard={handleSelectStandard}
        />

        <CenterViewport
          standard={activeStandard}
          values={values}
          unitSystem={unitSystem}
          warnings={evaluation.warnings}
          highlightedSymbol={highlightedSymbol}
          onHighlightSymbol={setHighlightedSymbol}
          onChangeValue={handleChangeValue}
        />

        <InspectorPanel
          standard={activeStandard}
          values={values}
          unitSystem={unitSystem}
          activePresetName={activePresetName}
          calculations={evaluation.calculations}
          highlightedSymbol={highlightedSymbol}
          onHighlightSymbol={setHighlightedSymbol}
          onSelectPreset={handleSelectPreset}
          onResetDefaults={handleResetDefaults}
          onChangeValue={handleChangeValue}
        />
      </div>

      {/* Footer Disclaimer */}
      <WorkspaceFooter />
    </div>
  );
}
