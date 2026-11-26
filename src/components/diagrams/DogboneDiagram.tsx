"use client";

import React from "react";
import {
  BlueprintDefs,
  BlueprintFrame,
  DimensionBadge,
  DimLine,
  clamp,
  findVariable,
  getVarNumber,
  type DiagramProps,
} from "./diagramUtils";

export function DogboneDiagram(props: DiagramProps) {
  const { standard, values, warnings, highlightedSymbol } = props;

  // Detect ISO vs ASTM vs straight-sided composite coupon
  const overallSym = findVariable(standard, "l3")
    ? "l3"
    : findVariable(standard, "LO")
      ? "LO"
      : "L";
  const parallelSym = findVariable(standard, "l1")
    ? "l1"
    : findVariable(standard, "L") && overallSym !== "L"
      ? "L"
      : null;
  const gaugeSym = findVariable(standard, "L0")
    ? "L0"
    : findVariable(standard, "G")
      ? "G"
      : null;
  const gripDistSym = findVariable(standard, "l2")
    ? "l2"
    : findVariable(standard, "D")
      ? "D"
      : null;
  const narrowWSym = findVariable(standard, "b1")
    ? "b1"
    : findVariable(standard, "W")
      ? "W"
      : "b";
  const outerWSym = findVariable(standard, "b2")
    ? "b2"
    : findVariable(standard, "WO")
      ? "WO"
      : null;
  const filletSym = findVariable(standard, "r")
    ? "r"
    : findVariable(standard, "R")
      ? "R"
      : null;
  const thickSym = findVariable(standard, "h")
    ? "h"
    : findVariable(standard, "T")
      ? "T"
      : "t";
  const loadSym = findVariable(standard, "F")
    ? "F"
    : findVariable(standard, "P")
      ? "P"
      : null;
  const extSym = findVariable(standard, "dL")
    ? "dL"
    : findVariable(standard, "eps")
      ? "eps"
      : null;

  const isStraightCoupon = !outerWSym;

  const overallLen = Math.max(40, getVarNumber(values, standard, [overallSym], 170));
  const parallelLen = parallelSym
    ? getVarNumber(values, standard, [parallelSym], overallLen * 0.45)
    : overallLen * 0.65;
  const gaugeLen = gaugeSym
    ? getVarNumber(values, standard, [gaugeSym], parallelLen * 0.65)
    : parallelLen * 0.55;
  const gripDist = gripDistSym
    ? getVarNumber(values, standard, [gripDistSym], overallLen * 0.68)
    : overallLen * 0.68;
  const narrowW = Math.max(1, getVarNumber(values, standard, [narrowWSym], 10));
  const outerW = outerWSym
    ? Math.max(narrowW, getVarNumber(values, standard, [outerWSym], narrowW * 1.9))
    : narrowW;
  const filletR = filletSym
    ? Math.max(1, getVarNumber(values, standard, [filletSym], 24))
    : 20;

  const cx = 410;
  const cy = 225;
  const drawTotalL = 470;
  const scaleX = drawTotalL / overallLen;
  const halfTotal = drawTotalL / 2;

  const halfOuterH = isStraightCoupon ? 34 : 52;
  const widthRatio = clamp(narrowW / Math.max(0.01, outerW), 0.28, 1);
  const halfInnerH = isStraightCoupon ? 34 : Math.round(halfOuterH * widthRatio);
  const halfParallel = clamp((parallelLen * scaleX) / 2, 42, halfTotal - 68);
  const halfGauge = clamp((gaugeLen * scaleX) / 2, 24, halfParallel - 8);
  const halfGrip = clamp((gripDist * scaleX) / 2, halfParallel + 12, halfTotal - 16);

  // True tangent circular fillet math:
  // Given vertical step dy = (halfOuterH - halfInnerH), a tangent circular arc of radius R_px
  // spans horizontal transition dx = sqrt(max(0, R_px^2 - (R_px - dy)^2))
  const dy = Math.max(0, halfOuterH - halfInnerH);
  const scaleY = outerW > 0 ? (2 * halfOuterH) / outerW : scaleX;
  const rawRpx = filletR * Math.min(scaleX, scaleY);
  const maxAvailableDx = Math.max(14, halfTotal - halfParallel - 32);
  // Ensure R_px is large enough for a clean single-arc tangent transition
  const minRpx = dy > 0 ? Math.max(dy + 4, (dy * dy + 14 * 14) / (2 * dy)) : 20;
  const Rpx = clamp(rawRpx, minRpx, 260);
  const rawDx = dy > 0 ? Math.sqrt(Math.max(1, 2 * Rpx * dy - dy * dy)) : 0;
  const filletDx = Math.min(rawDx, maxAvailableDx);
  const effR =
    dy > 0.5 ? (filletDx * filletDx + dy * dy) / (2 * dy) : 0;

  const xLeftEnd = cx - halfTotal;
  const xRightEnd = cx + halfTotal;
  const xLeftPar = cx - halfParallel;
  const xRightPar = cx + halfParallel;
  const xLeftShoulder = xLeftPar - filletDx;
  const xRightShoulder = xRightPar + filletDx;

  const specimenPath =
    isStraightCoupon || dy < 1
      ? [
          `M ${xLeftEnd} ${cy - halfOuterH}`,
          `L ${xRightEnd} ${cy - halfOuterH}`,
          `L ${xRightEnd} ${cy + halfOuterH}`,
          `L ${xLeftEnd} ${cy + halfOuterH}`,
          "Z",
        ].join(" ")
      : [
          `M ${xLeftEnd} ${cy - halfOuterH}`,
          `L ${xLeftShoulder} ${cy - halfOuterH}`,
          `A ${effR.toFixed(1)} ${effR.toFixed(1)} 0 0 1 ${xLeftPar} ${cy - halfInnerH}`,
          `L ${xRightPar} ${cy - halfInnerH}`,
          `A ${effR.toFixed(1)} ${effR.toFixed(1)} 0 0 1 ${xRightShoulder} ${cy - halfOuterH}`,
          `L ${xRightEnd} ${cy - halfOuterH}`,
          `L ${xRightEnd} ${cy + halfOuterH}`,
          `L ${xRightShoulder} ${cy + halfOuterH}`,
          `A ${effR.toFixed(1)} ${effR.toFixed(1)} 0 0 1 ${xRightPar} ${cy + halfInnerH}`,
          `L ${xLeftPar} ${cy + halfInnerH}`,
          `A ${effR.toFixed(1)} ${effR.toFixed(1)} 0 0 1 ${xLeftShoulder} ${cy + halfOuterH}`,
          `L ${xLeftEnd} ${cy + halfOuterH}`,
          "Z",
        ].join(" ");

  const strokePrimary = warnings.length > 0 ? "#f59e0b" : "#38bdf8";

  return (
    <svg
      viewBox="0 0 820 460"
      className="h-auto w-full select-none rounded-lg bg-slate-950"
      role="img"
      aria-label={`${standard.code} tensile specimen schematic`}
    >
      <BlueprintDefs />
      <BlueprintFrame
        standard={standard}
        subtitle={
          isStraightCoupon
            ? "Straight-sided composite tensile coupon with bonded end tabs"
            : "Parametric dumbbell tensile specimen with tangent circular fillets"
        }
      />

      {/* Axial & Transverse Centerlines */}
      <line
        x1="90"
        y1={cy}
        x2="730"
        y2={cy}
        stroke="rgba(148, 163, 184, 0.35)"
        strokeWidth="1"
        strokeDasharray="10 4 2 4"
      />
      <line
        x1={cx}
        y1={cy - halfOuterH - 30}
        x2={cx}
        y2={cy + halfOuterH + 30}
        stroke="rgba(148, 163, 184, 0.25)"
        strokeWidth="1"
        strokeDasharray="6 4"
      />

      {/* Specimen Body */}
      <path
        d={specimenPath}
        fill="url(#metal-fill)"
        stroke={strokePrimary}
        strokeWidth="2"
      />

      {/* Composite End Tabs if straight coupon */}
      {isStraightCoupon && (
        <>
          <rect
            x={xLeftEnd}
            y={cy - halfOuterH}
            width="62"
            height={halfOuterH * 2}
            fill="url(#cad-hatch)"
            stroke="rgba(148, 163, 184, 0.6)"
            strokeWidth="1.2"
          />
          <rect
            x={xRightEnd - 62}
            y={cy - halfOuterH}
            width="62"
            height={halfOuterH * 2}
            fill="url(#cad-hatch)"
            stroke="rgba(148, 163, 184, 0.6)"
            strokeWidth="1.2"
          />
        </>
      )}

      {/* Gauge Length Extensometer Marks */}
      {gaugeSym && (
        <>
          <line
            x1={cx - halfGauge}
            y1={cy - halfInnerH - 14}
            x2={cx - halfGauge}
            y2={cy + halfInnerH + 14}
            stroke="#34d399"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <line
            x1={cx + halfGauge}
            y1={cy - halfInnerH - 14}
            x2={cx + halfGauge}
            y2={cy + halfInnerH + 14}
            stroke="#34d399"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        </>
      )}

      {/* Grip Reference Lines */}
      {gripDistSym && (
        <>
          <line
            x1={cx - halfGrip}
            y1={cy - halfOuterH - 6}
            x2={cx - halfGrip}
            y2={cy + halfOuterH + 6}
            stroke="rgba(251, 191, 36, 0.45)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1={cx + halfGrip}
            y1={cy - halfOuterH - 6}
            x2={cx + halfGrip}
            y2={cy + halfOuterH + 6}
            stroke="rgba(251, 191, 36, 0.45)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        </>
      )}

      {/* Axial Tensile Load Arrows */}
      <line
        x1={xLeftEnd - 12}
        y1={cy}
        x2={xLeftEnd - 62}
        y2={cy}
        stroke="#fbbf24"
        strokeWidth="2.4"
        markerEnd="url(#load-arrow-amber)"
      />
      <line
        x1={xRightEnd + 12}
        y1={cy}
        x2={xRightEnd + 62}
        y2={cy}
        stroke="#fbbf24"
        strokeWidth="2.4"
        markerEnd="url(#load-arrow-amber)"
      />

      {/* Extension & Dimension Lines */}
      {/* Overall Length */}
      <line
        x1={xLeftEnd}
        y1={cy - halfOuterH - 6}
        x2={xLeftEnd}
        y2="82"
        stroke="rgba(148, 163, 184, 0.4)"
        strokeWidth="0.9"
      />
      <line
        x1={xRightEnd}
        y1={cy - halfOuterH - 6}
        x2={xRightEnd}
        y2="82"
        stroke="rgba(148, 163, 184, 0.4)"
        strokeWidth="0.9"
      />
      <DimLine
        x1={xLeftEnd + 4}
        y1="92"
        x2={xRightEnd - 4}
        y2="92"
        active={highlightedSymbol === overallSym}
      />

      {/* Narrow Parallel Length */}
      {parallelSym && (
        <>
          <line
            x1={xLeftPar}
            y1={cy - halfInnerH - 4}
            x2={xLeftPar}
            y2="122"
            stroke="rgba(148, 163, 184, 0.4)"
            strokeWidth="0.9"
          />
          <line
            x1={xRightPar}
            y1={cy - halfInnerH - 4}
            x2={xRightPar}
            y2="122"
            stroke="rgba(148, 163, 184, 0.4)"
            strokeWidth="0.9"
          />
          <DimLine
            x1={xLeftPar + 4}
            y1="130"
            x2={xRightPar - 4}
            y2="130"
            active={highlightedSymbol === parallelSym}
          />
        </>
      )}

      {/* Gauge Length */}
      {gaugeSym && (
        <DimLine
          x1={cx - halfGauge + 4}
          y1={cy + halfInnerH + 28}
          x2={cx + halfGauge - 4}
          y2={cy + halfInnerH + 28}
          active={highlightedSymbol === gaugeSym}
        />
      )}

      {/* Grip Distance */}
      {gripDistSym && (
        <DimLine
          x1={cx - halfGrip + 4}
          y1={cy + halfOuterH + 62}
          x2={cx + halfGrip - 4}
          y2={cy + halfOuterH + 62}
          active={highlightedSymbol === gripDistSym}
        />
      )}

      {/* Outer Width Dimension */}
      {outerWSym && (
        <DimLine
          x1={xLeftEnd + 24}
          y1={cy - halfOuterH + 3}
          x2={xLeftEnd + 24}
          y2={cy + halfOuterH - 3}
          active={highlightedSymbol === outerWSym}
        />
      )}

      {/* Narrow Width Dimension */}
      <DimLine
        x1={cx + halfGauge + 18}
        y1={cy - halfInnerH + 3}
        x2={cx + halfGauge + 18}
        y2={cy + halfInnerH - 3}
        active={highlightedSymbol === narrowWSym}
      />

      {/* Cross-Section Thickness Callout Inset (Right Side) */}
      <g transform="translate(692, 128)">
        <rect
          x="0"
          y="0"
          width="96"
          height="58"
          rx="6"
          fill="rgba(15, 23, 42, 0.85)"
          stroke="rgba(71, 85, 105, 0.7)"
          strokeWidth="1"
        />
        <text
          x="48"
          y="14"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="9"
          fontFamily="monospace"
        >
          SECTION A-A
        </text>
        <rect
          x="26"
          y="23"
          width="44"
          height="22"
          fill="url(#cad-hatch)"
          stroke={strokePrimary}
          strokeWidth="1.6"
        />
      </g>

      {/* Clickable Dimension Pill Badges */}
      <DimensionBadge {...props} symbol={overallSym} x={cx} y={92} />
      {parallelSym && (
        <DimensionBadge {...props} symbol={parallelSym} x={cx} y={130} />
      )}
      {gaugeSym && (
        <DimensionBadge
          {...props}
          symbol={gaugeSym}
          x={cx}
          y={cy + halfInnerH + 46}
        />
      )}
      {gripDistSym && (
        <DimensionBadge
          {...props}
          symbol={gripDistSym}
          x={cx}
          y={cy + halfOuterH + 78}
        />
      )}
      {outerWSym && (
        <DimensionBadge {...props} symbol={outerWSym} x={148} y={142} />
      )}
      <DimensionBadge {...props} symbol={narrowWSym} x={560} y={156} />
      {filletSym && (
        <DimensionBadge {...props} symbol={filletSym} x={245} y={322} />
      )}
      <DimensionBadge {...props} symbol={thickSym} x={740} y={204} />

      {/* Load & Test Badges */}
      {loadSym && (
        <DimensionBadge {...props} symbol={loadSym} x={115} y={272} tone="load" />
      )}
      {extSym && (
        <DimensionBadge {...props} symbol={extSym} x={688} y={365} tone="load" />
      )}
      {findVariable(standard, "v") && (
        <DimensionBadge {...props} symbol="v" x={150} y={415} tone="load" />
      )}
      {findVariable(standard, "eps_x") && (
        <DimensionBadge {...props} symbol="eps_x" x={235} y={412} tone="load" />
      )}
      {findVariable(standard, "eps_y") && (
        <DimensionBadge {...props} symbol="eps_y" x={585} y={412} tone="load" />
      )}
    </svg>
  );
}
