export type StandardWave = 1 | 2 | 3 | 4;

export type UnitSystem = "SI" | "Imperial";

export type DiagramTemplate =
  | "dogbone_2d"
  | "beam_flexural_2d"
  | "impact_notched_2d"
  | "hardness_indenter_2d"
  | "density_immersion_2d"
  | "shaft_hole_fit_2d"
  | "rolling_bearing_2d"
  | "spur_gear_2d"
  | "fastener_thread_2d"
  | "helical_spring_2d"
  | "mfr_extruder_2d"
  | "orifice_flow_2d"
  | "acoustic_probe_2d";

export type VariableGroup = "geometry" | "load_test";

export type UnitFamily =
  | "length"
  | "force"
  | "stress"
  | "mass"
  | "time"
  | "density"
  | "energy"
  | "temperature"
  | "power"
  | "pressure"
  | "velocity"
  | "resistance"
  | "voltage"
  | "current"
  | "angle"
  | "frequency"
  | "dimensionless";

export interface StandardPreset {
  name: string;
  values: Record<string, number>;
}

export interface StandardVariable {
  symbol: string;
  label: string;
  group: VariableGroup;
  unitFamily: UnitFamily;
  defaultUnit: string;
  defaultValue: number;
  min?: number;
  max?: number;
  description: string;
}

export interface StandardConstraint {
  expression: string;
  message: string;
}

export interface StandardCalculation {
  symbol: string;
  label: string;
  formula: string;
  unit: string;
  precision: number;
}

export interface StandardConfig {
  id: string;
  code: string;
  title: string;
  edition: string;
  wave: StandardWave;
  category: string;
  subcategory: string;
  equivalentIds: string[];
  template: DiagramTemplate;
  presets: StandardPreset[];
  variables: StandardVariable[];
  constraints: StandardConstraint[];
  calculations: StandardCalculation[];
}
