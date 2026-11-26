"use client";

import React from "react";
import { ArrowLeftRight, Globe, Scale } from "lucide-react";
import type { StandardConfig, UnitSystem } from "@/types/standard";

interface WorkspaceHeaderProps {
  standard: StandardConfig;
  allStandards: StandardConfig[];
  unitSystem: UnitSystem;
  onSelectStandard: (id: string) => void;
  onToggleUnitSystem: (system: UnitSystem) => void;
}

function formatFallbackCodeFromId(id: string): string {
  const parts = id.split("-");
  if (parts.length >= 2) {
    const org = parts[0].toUpperCase();
    const rest = parts.slice(1).join("-").toUpperCase();
    return `${org} ${rest}`;
  }
  return id.toUpperCase();
}

export function WorkspaceHeader({
  standard,
  allStandards,
  unitSystem,
  onSelectStandard,
  onToggleUnitSystem,
}: WorkspaceHeaderProps) {
  const isIso = standard.code.toUpperCase().startsWith("ISO");

  const equivalents = standard.equivalentIds.map((eqId) => {
    const resolved = allStandards.find((s) => s.id === eqId);
    return {
      id: eqId,
      code: resolved ? resolved.code : formatFallbackCodeFromId(eqId),
      available: Boolean(resolved),
    };
  });

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/90 bg-slate-900/80 px-5 py-3 backdrop-blur-sm">
      {/* Active Standard Identity & Edition Tag */}
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`shrink-0 rounded-md border px-2.5 py-1 font-mono text-xs font-bold tracking-wide ${
            isIso
              ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
              : "border-amber-500/40 bg-amber-500/15 text-amber-300"
          }`}
        >
          {standard.code}
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-sm font-semibold text-slate-100 sm:text-base">
              {standard.title}
            </h1>
            <span className="shrink-0 rounded-full border border-slate-700/90 bg-slate-800/90 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-300">
              Ed. {standard.edition}
            </span>
            <span className="hidden rounded border border-slate-800 bg-slate-950/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 lg:inline-block">
              Wave {standard.wave} · {standard.subcategory}
            </span>
          </div>
        </div>
      </div>

      {/* Right Controls: 1-Click ASTM <-> ISO Equivalent Switcher & Global SI <-> Imperial Toggle */}
      <div className="flex shrink-0 items-center gap-3">
        {/* 1-Click Equivalent Standard Switcher */}
        <div className="flex items-center gap-1.5">
          {equivalents.length > 0 ? (
            equivalents.map((eq) =>
              eq.available ? (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => onSelectStandard(eq.id)}
                  title={`1-click switch to equivalent standard ${eq.code}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 transition-all hover:border-indigo-400/70 hover:bg-indigo-500/25 active:scale-[0.99]"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5 text-indigo-300" />
                  <span>Switch to</span>
                  <span className="font-mono font-semibold text-white">
                    {eq.code}
                  </span>
                </button>
              ) : (
                <button
                  key={eq.id}
                  type="button"
                  disabled
                  title={`${eq.code} equivalent is linked (${eq.id}) and activates once loaded in the registry`}
                  className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs text-slate-400 opacity-80"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5 text-slate-500" />
                  <span>ASTM ↔ ISO:</span>
                  <span className="font-mono font-semibold text-slate-300">
                    {eq.code}
                  </span>
                </button>
              )
            )
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800/80 bg-slate-950/50 px-2.5 py-1.5 text-xs text-slate-500">
              <Globe className="h-3.5 w-3.5" />
              No direct equivalent
            </span>
          )}
        </div>

        {/* Global SI <-> Imperial Segmented Switcher */}
        <div
          role="group"
          aria-label="Global unit system switcher"
          className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-950 p-0.5"
        >
          <button
            type="button"
            onClick={() => onToggleUnitSystem("SI")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
              unitSystem === "SI"
                ? "bg-sky-500 text-slate-950 shadow-sm font-semibold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Scale className="h-3 w-3" />
            <span>SI</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleUnitSystem("Imperial")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
              unitSystem === "Imperial"
                ? "bg-amber-400 text-slate-950 shadow-sm font-semibold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <span>Imperial</span>
          </button>
        </div>
      </div>
    </header>
  );
}
