"use client";

import React from "react";
import { ShieldAlert } from "lucide-react";

export function WorkspaceFooter() {
  return (
    <footer className="flex items-center justify-between gap-4 border-t border-slate-800/90 bg-slate-950 px-5 py-2 text-[11px] text-slate-400">
      <div className="flex items-center gap-2 min-w-0">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-400/90" />
        <p className="truncate sm:whitespace-normal">
          <strong className="font-semibold text-slate-300">
            Engineering Disclaimer:
          </strong>{" "}
          All calculations, schematics, and preset values are provided strictly
          for preliminary engineering estimation and educational reference only,
          and must be verified against the official current edition of the
          published ISO or ASTM standard.
        </p>
      </div>
      <span className="hidden shrink-0 font-mono text-[10px] text-slate-500 xl:inline-block">
        100% Client-Side Computation
      </span>
    </footer>
  );
}
