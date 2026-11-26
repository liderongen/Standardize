"use client";

import React from "react";
import type { DiagramProps } from "./diagramUtils";
import { DogboneDiagram } from "./DogboneDiagram";
import { BeamFlexuralDiagram } from "./BeamFlexuralDiagram";
import { ImpactNotchedDiagram } from "./ImpactNotchedDiagram";
import { HardnessIndenterDiagram } from "./HardnessIndenterDiagram";
import { DensityImmersionDiagram } from "./DensityImmersionDiagram";
import { ShaftHoleFitDiagram } from "./ShaftHoleFitDiagram";
import { RollingBearingDiagram } from "./RollingBearingDiagram";
import { SpurGearDiagram } from "./SpurGearDiagram";
import { FastenerThreadDiagram } from "./FastenerThreadDiagram";
import { HelicalSpringDiagram } from "./HelicalSpringDiagram";
import { MfrExtruderDiagram } from "./MfrExtruderDiagram";
import { OrificeFlowDiagram } from "./OrificeFlowDiagram";
import { AcousticProbeDiagram } from "./AcousticProbeDiagram";

export function DiagramRenderer(props: DiagramProps) {
  switch (props.standard.template) {
    case "dogbone_2d":
      return <DogboneDiagram {...props} />;
    case "beam_flexural_2d":
      return <BeamFlexuralDiagram {...props} />;
    case "impact_notched_2d":
      return <ImpactNotchedDiagram {...props} />;
    case "hardness_indenter_2d":
      return <HardnessIndenterDiagram {...props} />;
    case "density_immersion_2d":
      return <DensityImmersionDiagram {...props} />;
    case "shaft_hole_fit_2d":
      return <ShaftHoleFitDiagram {...props} />;
    case "rolling_bearing_2d":
      return <RollingBearingDiagram {...props} />;
    case "spur_gear_2d":
      return <SpurGearDiagram {...props} />;
    case "fastener_thread_2d":
      return <FastenerThreadDiagram {...props} />;
    case "helical_spring_2d":
      return <HelicalSpringDiagram {...props} />;
    case "mfr_extruder_2d":
      return <MfrExtruderDiagram {...props} />;
    case "orifice_flow_2d":
      return <OrificeFlowDiagram {...props} />;
    case "acoustic_probe_2d":
      return <AcousticProbeDiagram {...props} />;
    default: {
      const _exhaustive: never = props.standard.template;
      return _exhaustive;
    }
  }
}
