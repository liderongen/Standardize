"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Compass,
  FolderTree,
  Layers,
  Search,
  X,
} from "lucide-react";
import type { StandardConfig, StandardWave } from "@/types/standard";

interface CatalogSidebarProps {
  standards: StandardConfig[];
  activeStandardId: string;
  onSelectStandard: (id: string) => void;
}

const WAVE_METADATA: Record<
  StandardWave,
  { label: string; subtitle: string; badgeClass: string }
> = {
  1: {
    label: "Wave 1",
    subtitle: "Materials & Mechanical Testing",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  2: {
    label: "Wave 2",
    subtitle: "Machine Elements & Fits",
    badgeClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  },
  3: {
    label: "Wave 3",
    subtitle: "Polymer, Rheology & Thermal",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  4: {
    label: "Wave 4",
    subtitle: "Fluids, Acoustics & Electrical",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
};

const ALL_WAVES: StandardWave[] = [1, 2, 3, 4];

export function CatalogSidebar({
  standards,
  activeStandardId,
  onSelectStandard,
}: CatalogSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [waveFilter, setWaveFilter] = useState<StandardWave | "ALL">("ALL");
  const [collapsedWaves, setCollapsedWaves] = useState<Record<number, boolean>>(
    {}
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredStandards = useMemo(() => {
    return standards.filter((std) => {
      if (waveFilter !== "ALL" && std.wave !== waveFilter) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const haystack = [
        std.code,
        std.title,
        std.category,
        std.subcategory,
        `wave ${std.wave}`,
        `w${std.wave}`,
        ...std.equivalentIds,
        ...std.variables.map((v) => `${v.symbol} ${v.label}`),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [standards, waveFilter, normalizedQuery]);

  const groupedByWave = useMemo(() => {
    const map = new Map<StandardWave, Map<string, StandardConfig[]>>();
    for (const wave of ALL_WAVES) {
      map.set(wave, new Map());
    }
    for (const std of filteredStandards) {
      const waveMap = map.get(std.wave)!;
      const catList = waveMap.get(std.category) ?? [];
      catList.push(std);
      waveMap.set(std.category, catList);
    }
    return map;
  }, [filteredStandards]);

  const toggleWave = (wave: StandardWave) => {
    setCollapsedWaves((prev) => ({
      ...prev,
      [wave]: !prev[wave],
    }));
  };

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-slate-800/90 bg-slate-900/75 backdrop-blur-sm">
      {/* Brand / Catalog Title */}
      <div className="flex items-center gap-2.5 border-b border-slate-800/90 px-4 py-3.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-400">
          <Compass className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold tracking-tight text-slate-100">
              Standardize
            </span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400">
              v0.1
            </span>
          </div>
          <p className="truncate text-[11px] text-slate-400">
            ISO &amp; ASTM Standards Catalog
          </p>
        </div>
      </div>

      {/* Search & Wave Filter Controls */}
      <div className="space-y-2.5 border-b border-slate-800/80 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search code, keyword, wave..."
            aria-label="Search standards catalog"
            className="w-full rounded-md border border-slate-800 bg-slate-950/90 py-1.5 pl-8 pr-7 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500/60 focus:outline-none focus:ring-1 focus:ring-sky-500/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-slate-300"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Wave 1-4 Quick Filter Bar */}
        <div className="grid grid-cols-5 gap-1">
          <button
            type="button"
            onClick={() => setWaveFilter("ALL")}
            className={`rounded px-1.5 py-1 text-[11px] font-medium transition-colors ${
              waveFilter === "ALL"
                ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                : "bg-slate-950/60 text-slate-400 border border-slate-800/80 hover:border-slate-700 hover:text-slate-200"
            }`}
          >
            All
          </button>
          {ALL_WAVES.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWaveFilter(waveFilter === w ? "ALL" : w)}
              className={`rounded px-1.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                waveFilter === w
                  ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                  : "bg-slate-950/60 text-slate-400 border border-slate-800/80 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              W{w}
            </button>
          ))}
        </div>
      </div>

      {/* Wave 1-4 Tree List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-2">
        {filteredStandards.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/40 px-3 py-6 text-center">
            <FolderTree className="mx-auto mb-2 h-5 w-5 text-slate-600" />
            <p className="text-xs font-medium text-slate-400">
              No matching standards
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Try clearing the search query or selecting another wave filter.
            </p>
          </div>
        ) : (
          ALL_WAVES.map((wave) => {
            if (waveFilter !== "ALL" && waveFilter !== wave) {
              return null;
            }

            const categoriesMap = groupedByWave.get(wave)!;
            const waveCount = Array.from(categoriesMap.values()).reduce(
              (acc, list) => acc + list.length,
              0
            );

            // Hide empty waves while actively searching by text
            if (normalizedQuery && waveCount === 0) {
              return null;
            }

            const meta = WAVE_METADATA[wave];
            const isCollapsed = Boolean(collapsedWaves[wave]);

            return (
              <div
                key={wave}
                className="rounded-lg border border-slate-800/70 bg-slate-950/40 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleWave(wave)}
                  className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isCollapsed ? (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    )}
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="truncate text-xs font-medium text-slate-300">
                      {meta.subtitle}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-800/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    {waveCount}
                  </span>
                </button>

                {!isCollapsed && (
                  <div className="border-t border-slate-800/60 px-2 py-1.5 space-y-2">
                    {waveCount === 0 ? (
                      <p className="px-2 py-1.5 text-[11px] italic text-slate-500">
                        No standards loaded in {meta.label} yet.
                      </p>
                    ) : (
                      Array.from(categoriesMap.entries()).map(
                        ([category, items]) => (
                          <div key={category} className="space-y-1">
                            <div className="flex items-center gap-1.5 px-1.5 pt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                              <Layers className="h-3 w-3 text-slate-600" />
                              <span className="truncate">{category}</span>
                            </div>

                            <div className="space-y-0.5">
                              {items.map((std) => {
                                const isActive = std.id === activeStandardId;
                                const isIso = std.code
                                  .toUpperCase()
                                  .startsWith("ISO");

                                return (
                                  <button
                                    key={std.id}
                                    type="button"
                                    onClick={() => onSelectStandard(std.id)}
                                    className={`group flex w-full flex-col gap-0.5 rounded-md px-2.5 py-2 text-left transition-all ${
                                      isActive
                                        ? "bg-sky-500/15 border border-sky-500/40 shadow-sm"
                                        : "border border-transparent hover:bg-slate-800/60"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span
                                        className={`font-mono text-xs font-semibold ${
                                          isActive
                                            ? "text-sky-300"
                                            : "text-slate-200 group-hover:text-white"
                                        }`}
                                      >
                                        {std.code}
                                      </span>
                                      <span
                                        className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                                          isIso
                                            ? "bg-sky-500/10 text-sky-400"
                                            : "bg-amber-500/10 text-amber-400"
                                        }`}
                                      >
                                        {std.subcategory}
                                      </span>
                                    </div>
                                    <span className="line-clamp-1 text-[11px] text-slate-400">
                                      {std.title}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Registry Summary Status */}
      <div className="border-t border-slate-800/80 bg-slate-950/60 px-3.5 py-2 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Loaded Standards</span>
        <span className="font-mono text-slate-300">
          {filteredStandards.length} / {standards.length}
        </span>
      </div>
    </aside>
  );
}
